import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { 
  ArrowLeft, 
  Terminal, 
  ShieldAlert, 
  Key, 
  CheckSquare, 
  Wallet,
  Eye,
  EyeOff,
  Copy,
  Lock,
  Plus,
  Image as ImageIcon,
  Upload,
  Trash2,
  X,
  FileText,
  Download
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';

// Subcomponents
import AppTasksTab from '@/components/apps/AppTasksTab';
import AppCredentialsTab from '@/components/apps/AppCredentialsTab';
import AppFinancialsTab from '@/components/apps/AppFinancialsTab';

interface Application {
  id: string;
  name: string;
  url: string;
  customer_id: string;
  customers: { name: string };
  domain_names?: string[];
  domain_account_id?: string;
  domain_password?: string;
  database_account_id?: string;
  database_account_password?: string;
  database_id?: string;
  database_password?: string;
  database_company?: string;
  host_id?: string;
  host_password?: string;
  hosting_company?: string;
  project_start_date?: string;
  project_end_date?: string;
  yearly_payment_due_date?: string;
  image_urls?: string[];
  custom_details?: { title: string; value: string }[];
}

export default function ApplicationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // Custom Details state
  const [customDetailTitle, setCustomDetailTitle] = useState('');
  const [customDetailValue, setCustomDetailValue] = useState('');

  useEffect(() => {
    if (id) fetchApp();
  }, [id]);

  const fetchApp = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('applications')
      .select('*, customers(name)')
      .eq('id', id)
      .single();

    if (error) {
       toast.error('System Failure: Application data unreachable');
       navigate('/applications');
    } else {
       setApp(data);
    }
    setLoading(false);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !app) return;

    setUploading(true);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${app.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('project_images')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('project_images')
        .getPublicUrl(fileName);

      if (!data.publicUrl) throw new Error("Failed to generate public URL");

      const updatedImageUrls = [...(app.image_urls || []), data.publicUrl];
      
      const { error: updateError } = await supabase
        .from('applications')
        .update({ image_urls: updatedImageUrls })
        .eq('id', app.id);
        
      if (updateError) throw updateError;
      
      setApp({ ...app, image_urls: updatedImageUrls });
      toast.success('Media successfully uploaded to vault');
    } catch (error: any) {
      toast.error('Upload failed: ' + error.message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDeleteImage = async (urlToDelete: string) => {
    if (!app) return;
    if (!confirm('Are you sure you want to permanently delete this media from the vault?')) return;
    
    try {
      // Update DB
      const updatedImageUrls = (app.image_urls || []).filter(url => url !== urlToDelete);
      
      const { error: updateError } = await supabase
        .from('applications')
        .update({ image_urls: updatedImageUrls })
        .eq('id', app.id);
        
      if (updateError) throw updateError;
      
      setApp({ ...app, image_urls: updatedImageUrls });
      if (selectedImage === urlToDelete) setSelectedImage(null);
      toast.success('Media successfully purged');
    } catch (error: any) {
      toast.error('Purge failed: ' + error.message);
    }
  };

  const handleDownloadImage = async (url: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      // Extract the filename from the URL, or use a default
      const fileName = url.split('/').pop()?.split('?')[0] || 'project_media.png';
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(blobUrl);
      document.body.removeChild(a);
      toast.success('Download started');
    } catch (err: any) {
      toast.error('Failed to download media: ' + err.message);
    }
  };

  const handleAddCustomDetail = async () => {
    if (!customDetailTitle.trim() || !customDetailValue.trim() || !app) return;
    
    try {
      const newDetail = { title: customDetailTitle.trim(), value: customDetailValue.trim() };
      const updatedDetails = [...(app.custom_details || []), newDetail];
      
      const { error } = await supabase
        .from('applications')
        .update({ custom_details: updatedDetails })
        .eq('id', app.id);
        
      if (error) throw error;
      
      setApp({ ...app, custom_details: updatedDetails });
      setCustomDetailTitle('');
      setCustomDetailValue('');
      toast.success('Custom detail added to vault');
    } catch (error: any) {
      toast.error('Failed to add detail: ' + error.message);
    }
  };

  const handleRemoveCustomDetail = async (index: number) => {
    if (!app || !confirm('Permanently delete this detail?')) return;
    
    try {
      const updatedDetails = [...(app.custom_details || [])];
      updatedDetails.splice(index, 1);
      
      const { error } = await supabase
        .from('applications')
        .update({ custom_details: updatedDetails })
        .eq('id', app.id);
        
      if (error) throw error;
      
      setApp({ ...app, custom_details: updatedDetails });
      toast.success('Detail purged');
    } catch (error: any) {
      toast.error('Purge failed: ' + error.message);
    }
  };

  if (loading) return <div className="flex justify-center items-center h-96 animate-pulse font-mono text-primary uppercase tracking-[0.4em] text-sm">ACCESSING_NODE_DATA...</div>;
  if (!app) return null;

  return (
    <div className="space-y-6 md:space-y-8">
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex items-center gap-6"
      >
        <Button 
          variant="outline" 
          onClick={() => navigate('/applications')}
          className="rounded-xl border-white/5 bg-white/5 text-muted-foreground hover:text-white hover:bg-white/10 h-10 px-6 transition-all"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> RE_ROUTE
        </Button>
        <div className="h-6 w-px bg-white/5 mx-2" />
        <div className="flex items-center gap-4 bg-white/5 px-4 py-2 rounded-xl border border-white/5 shadow-inner">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none">NODE_ID:</p>
          <p className="text-[10px] font-mono text-primary font-bold leading-none select-all">{app.id}</p>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row justify-between items-center md:items-end gap-8 bg-card/40 backdrop-blur-md p-10 rounded-3xl border border-white/5 overflow-hidden relative shadow-2xl"
      >
        <div className="absolute top-0 right-0 p-8 font-bold text-[80px] leading-none opacity-[0.03] select-none pointer-events-none text-primary font-heading">
          {app.name.slice(0, 3)}
        </div>
        <div className="space-y-4 relative z-10 text-center md:text-left">
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-primary uppercase tracking-[0.4em] mb-3 leading-none opacity-80">Deployment Identity</p>
            <div className="h-0.5 w-16 bg-primary/30 rounded-full mx-auto md:mx-0" />
          </div>
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold tracking-tight text-white uppercase font-heading leading-tight">{app.name}</h1>
          <p className="text-xs md:text-sm text-muted-foreground font-mono uppercase tracking-[0.2em] pt-2">
            Owner: <span className="text-white font-bold underline decoration-primary/30 underline-offset-8 decoration-2">{app.customers?.name}</span>
          </p>
        </div>
        
        <div className="flex gap-4 relative z-10">
           <Button className="bg-primary text-primary-foreground rounded-2xl uppercase font-black text-[11px] tracking-widest px-8 h-14 hover:opacity-90 shadow-[0_0_30px_rgba(var(--primary),0.3)] transition-all">
              Execute_Action
           </Button>
        </div>
      </motion.div>

      <Tabs defaultValue="infrastructure" className="w-full flex-col">
        <TabsList className="bg-white/5 border border-white/5 w-full justify-start rounded-2xl h-auto p-1.5 gap-2 mb-6 md:mb-8 backdrop-blur-md flex-nowrap overflow-x-auto">
          <TabsTrigger 
            value="infrastructure" 
            className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-muted-foreground hover:text-foreground h-12 px-8 uppercase text-[11px] font-bold tracking-[0.2em] transition-all flex-none"
          >
            <Terminal className="w-4 h-4 mr-3 shrink-0" /> Core_Infrastructure
          </TabsTrigger>
          <TabsTrigger 
            value="media" 
            className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-muted-foreground hover:text-foreground h-12 px-8 uppercase text-[11px] font-bold tracking-[0.2em] transition-all flex-none"
          >
            <ImageIcon className="w-4 h-4 mr-3 shrink-0" /> Media_Vault
          </TabsTrigger>
          <TabsTrigger 
            value="custom" 
            className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-muted-foreground hover:text-foreground h-12 px-8 uppercase text-[11px] font-bold tracking-[0.2em] transition-all flex-none"
          >
            <FileText className="w-4 h-4 mr-3 shrink-0" /> Custom_Details
          </TabsTrigger>
          <TabsTrigger 
            value="tasks" 
            className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-muted-foreground hover:text-foreground h-12 px-8 uppercase text-[11px] font-bold tracking-[0.2em] transition-all flex-none"
          >
            <CheckSquare className="w-4 h-4 mr-3 shrink-0" /> Operation_Logs
          </TabsTrigger>
          <TabsTrigger 
            value="credentials" 
            className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-muted-foreground hover:text-foreground h-12 px-8 uppercase text-[11px] font-bold tracking-[0.2em] transition-all flex-none"
          >
            <Lock className="w-4 h-4 mr-3 shrink-0" /> Security_Vault
          </TabsTrigger>
          <TabsTrigger 
            value="financials" 
            className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-muted-foreground hover:text-foreground h-12 px-8 uppercase text-[11px] font-bold tracking-[0.2em] transition-all flex-none"
          >
            <Wallet className="w-4 h-4 mr-3 shrink-0" /> Balance_Unit
          </TabsTrigger>
        </TabsList>

        <AnimatePresence mode="wait">
          {/* INFRASTRUCTURE TAB */}
          <TabsContent value="infrastructure" className="mt-0 focus-visible:ring-0">
             <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full">
               <div className="bg-card/40 backdrop-blur-md p-6 md:p-8 rounded-3xl border border-white/5 space-y-8 w-full min-w-0">
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 w-full min-w-0">
                    
                    {/* Domain */}
                    <div className="space-y-4 min-w-0">
                      <h3 className="text-primary text-xs uppercase tracking-widest font-bold border-b border-white/5 pb-2 truncate">Domain Registry</h3>
                      <div className="space-y-2 font-mono text-[11px]">
                         <div className="flex flex-col xl:flex-row xl:justify-between gap-1 xl:gap-4 border-b border-white/5 pb-2 xl:pb-1">
                           <span className="text-muted-foreground shrink-0">DOMAINS:</span> 
                           <span className="text-white break-all">{app.domain_names?.join(', ') || 'N/A'}</span>
                         </div>
                         <div className="flex flex-col xl:flex-row xl:justify-between gap-1 xl:gap-4 border-b border-white/5 pb-2 xl:pb-1">
                           <span className="text-muted-foreground shrink-0">ACCOUNT:</span> 
                           <span className="text-white break-all">{app.domain_account_id || 'N/A'}</span>
                         </div>
                         <div className="flex flex-col xl:flex-row xl:justify-between gap-1 xl:gap-4 border-b border-white/5 pb-2 xl:pb-1">
                           <span className="text-muted-foreground shrink-0">PASSWORD:</span> 
                           <span className="text-white break-all blur-sm hover:blur-none transition-all cursor-pointer select-all">{app.domain_password || 'N/A'}</span>
                         </div>
                      </div>
                    </div>

                    {/* Database */}
                    <div className="space-y-4 min-w-0">
                      <h3 className="text-primary text-xs uppercase tracking-widest font-bold border-b border-white/5 pb-2 truncate">Database Registry</h3>
                      <div className="space-y-2 font-mono text-[11px]">
                         <div className="flex flex-col xl:flex-row xl:justify-between gap-1 xl:gap-4 border-b border-white/5 pb-2 xl:pb-1">
                           <span className="text-muted-foreground shrink-0">PROVIDER:</span> 
                           <span className="text-white break-all">{app.database_company || 'N/A'}</span>
                         </div>
                         <div className="flex flex-col xl:flex-row xl:justify-between gap-1 xl:gap-4 border-b border-white/5 pb-2 xl:pb-1">
                           <span className="text-muted-foreground shrink-0">ACCOUNT:</span> 
                           <span className="text-white break-all">{app.database_account_id || 'N/A'}</span>
                         </div>
                         <div className="flex flex-col xl:flex-row xl:justify-between gap-1 xl:gap-4 border-b border-white/5 pb-2 xl:pb-1">
                           <span className="text-muted-foreground shrink-0">PASSWORD:</span> 
                           <span className="text-white break-all blur-sm hover:blur-none transition-all cursor-pointer select-all">{app.database_account_password || 'N/A'}</span>
                         </div>
                         <div className="flex flex-col xl:flex-row xl:justify-between gap-1 xl:gap-4 border-b border-white/5 pb-2 xl:pb-1">
                           <span className="text-muted-foreground shrink-0">DB_ID:</span> 
                           <span className="text-white break-all">{app.database_id || 'N/A'}</span>
                         </div>
                         <div className="flex flex-col xl:flex-row xl:justify-between gap-1 xl:gap-4 border-b border-white/5 pb-2 xl:pb-1">
                           <span className="text-muted-foreground shrink-0">DB_PASS:</span> 
                           <span className="text-white break-all blur-sm hover:blur-none transition-all cursor-pointer select-all">{app.database_password || 'N/A'}</span>
                         </div>
                      </div>
                    </div>

                    {/* Host */}
                    <div className="space-y-4 min-w-0">
                      <h3 className="text-primary text-xs uppercase tracking-widest font-bold border-b border-white/5 pb-2 truncate">Host Infrastructure</h3>
                      <div className="space-y-2 font-mono text-[11px]">
                         <div className="flex flex-col xl:flex-row xl:justify-between gap-1 xl:gap-4 border-b border-white/5 pb-2 xl:pb-1">
                           <span className="text-muted-foreground shrink-0">PROVIDER:</span> 
                           <span className="text-white break-all">{app.hosting_company || 'N/A'}</span>
                         </div>
                         <div className="flex flex-col xl:flex-row xl:justify-between gap-1 xl:gap-4 border-b border-white/5 pb-2 xl:pb-1">
                           <span className="text-muted-foreground shrink-0">ACCOUNT:</span> 
                           <span className="text-white break-all">{app.host_id || 'N/A'}</span>
                         </div>
                         <div className="flex flex-col xl:flex-row xl:justify-between gap-1 xl:gap-4 border-b border-white/5 pb-2 xl:pb-1">
                           <span className="text-muted-foreground shrink-0">PASSWORD:</span> 
                           <span className="text-white break-all blur-sm hover:blur-none transition-all cursor-pointer select-all">{app.host_password || 'N/A'}</span>
                         </div>
                      </div>
                    </div>

                    {/* Timeline */}
                    <div className="space-y-4 min-w-0">
                      <h3 className="text-primary text-xs uppercase tracking-widest font-bold border-b border-white/5 pb-2 truncate">Project Timeline</h3>
                      <div className="space-y-2 font-mono text-[11px]">
                         <div className="flex flex-col xl:flex-row xl:justify-between gap-1 xl:gap-4 border-b border-white/5 pb-2 xl:pb-1">
                           <span className="text-muted-foreground shrink-0">START_DATE:</span> 
                           <span className="text-white break-all">{app.project_start_date || 'N/A'}</span>
                         </div>
                         <div className="flex flex-col xl:flex-row xl:justify-between gap-1 xl:gap-4 border-b border-white/5 pb-2 xl:pb-1">
                           <span className="text-muted-foreground shrink-0">END_DATE:</span> 
                           <span className="text-white break-all">{app.project_end_date || 'N/A'}</span>
                         </div>
                         <div className="flex flex-col xl:flex-row xl:justify-between gap-1 xl:gap-4 border-b border-white/5 pb-2 xl:pb-1">
                           <span className="text-muted-foreground shrink-0">PAYMENT_DUE:</span> 
                           <span className="text-white break-all">{app.yearly_payment_due_date || 'N/A'}</span>
                         </div>
                      </div>
                    </div>

                 </div>
               </div>
             </motion.div>
          </TabsContent>

          {/* MEDIA VAULT TAB */}
          <TabsContent value="media" className="mt-0 focus-visible:ring-0">
             <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full">
               <div className="bg-card/40 backdrop-blur-md p-6 md:p-8 rounded-3xl border border-white/5 space-y-8 w-full min-w-0">
                 
                 <div className="flex justify-between items-center border-b border-white/5 pb-4">
                   <h3 className="text-primary text-xs uppercase tracking-widest font-bold flex items-center gap-2">
                     <ImageIcon className="w-4 h-4" /> Project Media Gallery
                   </h3>
                   
                   <div className="flex gap-2 w-full max-w-md ml-4">
                     <input 
                       type="file" 
                       accept="image/*"
                       className="hidden"
                       ref={fileInputRef}
                       onChange={handleFileUpload}
                     />
                     <Button 
                       onClick={() => fileInputRef.current?.click()}
                       disabled={uploading}
                       className="rounded-xl h-10 px-6 text-[10px] font-bold uppercase tracking-widest bg-white/5 hover:bg-white/10 text-white border border-white/5 transition-all shadow-inner w-full sm:w-auto"
                     >
                       {uploading ? <span className="animate-pulse">Uploading...</span> : <><Upload className="w-3.5 h-3.5 mr-2" /> Upload Image</>}
                     </Button>
                   </div>
                 </div>

                 {(!app.image_urls || app.image_urls.length === 0) ? (
                   <div className="h-64 border border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center text-muted-foreground font-mono text-[10px] uppercase tracking-widest bg-white/[0.02]">
                     <ImageIcon className="w-12 h-12 mb-6 opacity-10 animate-pulse text-primary" />
                     No media uploaded to project vault
                   </div>
                 ) : (
                   <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
                     {app.image_urls.map((url, i) => (
                       <div key={i} className="break-inside-avoid relative group">
                         <img 
                           src={url} 
                           alt={`Screenshot ${i}`} 
                           className="w-full rounded-2xl border border-white/5 shadow-xl hover:shadow-primary/10 transition-all cursor-pointer"
                           onClick={() => setSelectedImage(url)}
                         />
                         <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-2">
                           <Button 
                             size="icon"
                             variant="secondary"
                             onClick={(e) => { e.stopPropagation(); handleDownloadImage(url); }}
                             className="h-8 w-8 rounded-full shadow-lg bg-black/50 text-white hover:bg-primary border border-white/10 backdrop-blur-md"
                           >
                             <Download className="w-4 h-4" />
                           </Button>
                           <Button 
                             size="icon"
                             variant="destructive"
                             onClick={(e) => { e.stopPropagation(); handleDeleteImage(url); }}
                             className="h-8 w-8 rounded-full shadow-lg"
                           >
                             <Trash2 className="w-4 h-4" />
                           </Button>
                         </div>
                       </div>
                     ))}
                   </div>
                 )}

                 {/* Lightbox for selected image */}
                 <AnimatePresence>
                   {selectedImage && (
                     <motion.div 
                       initial={{ opacity: 0 }} 
                       animate={{ opacity: 1 }} 
                       exit={{ opacity: 0 }}
                       className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4"
                       onClick={() => setSelectedImage(null)}
                     >
                       <div className="absolute top-6 right-6 flex items-center gap-4">
                         <Button 
                           variant="ghost" 
                           className="text-white hover:bg-white/10 rounded-full h-12 w-12 p-0 bg-black/40 backdrop-blur-md border border-white/10"
                           onClick={(e) => { e.stopPropagation(); handleDownloadImage(selectedImage); }}
                         >
                           <Download className="w-5 h-5" />
                         </Button>
                         <Button 
                           variant="ghost" 
                           className="text-white hover:bg-white/10 rounded-full h-12 w-12 p-0 bg-black/40 backdrop-blur-md border border-white/10"
                           onClick={() => setSelectedImage(null)}
                         >
                           <X className="w-6 h-6" />
                         </Button>
                       </div>
                       <img 
                         src={selectedImage} 
                         className="max-h-[90vh] max-w-[90vw] object-contain rounded-xl shadow-2xl border border-white/10"
                         alt="Expanded Media"
                         onClick={e => e.stopPropagation()}
                       />
                     </motion.div>
                   )}
                 </AnimatePresence>

               </div>
             </motion.div>
          </TabsContent>

          {/* CUSTOM DETAILS TAB */}
          <TabsContent value="custom" className="mt-0 focus-visible:ring-0">
             <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full">
               <div className="bg-card/40 backdrop-blur-md p-6 md:p-8 rounded-3xl border border-white/5 space-y-8 w-full min-w-0">
                 
                 <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/5 pb-4 gap-4">
                   <h3 className="text-primary text-xs uppercase tracking-widest font-bold flex items-center gap-2">
                     <FileText className="w-4 h-4" /> Custom Project Details
                   </h3>
                   
                   <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                     <input 
                       type="text" 
                       placeholder="Title (e.g. Server IP)" 
                       className="w-full sm:w-40 bg-white/5 border border-white/10 text-foreground rounded-xl h-10 px-4 text-xs focus:border-primary/50 focus:outline-none transition-all font-mono"
                       value={customDetailTitle}
                       onChange={(e) => setCustomDetailTitle(e.target.value)}
                     />
                     <input 
                       type="text" 
                       placeholder="Value / Detail / Link" 
                       className="w-full sm:w-64 bg-white/5 border border-white/10 text-foreground rounded-xl h-10 px-4 text-xs focus:border-primary/50 focus:outline-none transition-all font-mono"
                       value={customDetailValue}
                       onChange={(e) => setCustomDetailValue(e.target.value)}
                       onKeyDown={(e) => { if (e.key === 'Enter') handleAddCustomDetail(); }}
                     />
                     <Button 
                       onClick={handleAddCustomDetail}
                       disabled={!customDetailTitle.trim() || !customDetailValue.trim()}
                       className="rounded-xl h-10 px-6 text-[10px] font-bold uppercase tracking-widest bg-white/5 hover:bg-white/10 text-white border border-white/5 transition-all shadow-inner"
                     >
                       <Plus className="w-3.5 h-3.5 mr-2" /> Add Detail
                     </Button>
                   </div>
                 </div>

                 {(!app.custom_details || app.custom_details.length === 0) ? (
                   <div className="h-64 border border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center text-muted-foreground font-mono text-[10px] uppercase tracking-widest bg-white/[0.02]">
                     <FileText className="w-12 h-12 mb-6 opacity-10 animate-pulse text-primary" />
                     No custom details added to this project
                   </div>
                 ) : (
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                     {app.custom_details.map((detail, i) => (
                       <div key={i} className="bg-white/5 border border-white/5 rounded-2xl p-5 relative group shadow-lg hover:border-primary/20 transition-all">
                         <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                           <button 
                             onClick={() => handleRemoveCustomDetail(i)}
                             className="text-muted-foreground hover:text-red-400 p-1"
                           >
                             <Trash2 className="w-4 h-4" />
                           </button>
                         </div>
                         <h4 className="text-primary text-[10px] font-bold uppercase tracking-widest mb-3 pr-8 truncate">
                           {detail.title}
                         </h4>
                         <div className="text-sm font-mono text-white break-all">
                           {detail.value.startsWith('http') ? (
                             <a href={detail.value} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">
                               {detail.value}
                             </a>
                           ) : (
                             detail.value
                           )}
                         </div>
                       </div>
                     ))}
                   </div>
                 )}
               </div>
             </motion.div>
          </TabsContent>

          {/* OTHER TABS */}
          <TabsContent value="tasks" className="mt-0 focus-visible:ring-0">
             <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <AppTasksTab appId={app.id} />
             </motion.div>
          </TabsContent>
          <TabsContent value="credentials" className="mt-0 focus-visible:ring-0">
             <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <AppCredentialsTab appId={app.id} userRole="admin" />
             </motion.div>
          </TabsContent>
          <TabsContent value="financials" className="mt-0 focus-visible:ring-0">
             <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <AppFinancialsTab appId={app.id} userRole="admin" />
             </motion.div>
          </TabsContent>
        </AnimatePresence>
      </Tabs>
    </div>
  );
}
