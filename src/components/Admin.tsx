import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { Camera, Briefcase, User, Upload, Trash2, Plus, LogOut, GripVertical, LayoutDashboard, Eye, EyeOff, MessageSquare, Heart, Reply, Image, Settings, Video, Clock, Pencil } from "lucide-react";
import { toast } from "sonner";
import { detectPlatform } from "@/lib/music";
import StoriesTab from "@/components/admin/StoriesTab";

type VisualPhoto = {
  id: string;
  title: string;
  description: string;
  image_url: string;
  display_order: number;
  is_enabled: boolean;
  comments_enabled: boolean;
  media_type: string;
  music_url?: string | null;
  music_title?: string | null;
};

type WorksProject = {
  id: string;
  title: string;
  description: string;
  tags: string[];
  link: string;
  display_order: number;
  image_url: string | null;
  category: string;
};

const PROJECT_CATEGORIES = ["project", "hackathon", "experiment", "client"] as const;

type AboutContent = {
  id: string;
  bio_paragraphs: string[];
  skills: { title: string; skills: string[] }[];
  profile_image_url: string;
  email: string;
  tagline: string;
  username?: string;
  display_name?: string;
  website_url?: string | null;
  github_url?: string | null;
  instagram_url?: string | null;
  facebook_url?: string | null;
  banner_url?: string | null;
  banner_type?: string | null;
  profile_music_url?: string | null;
  profile_music_title?: string | null;
  note_text?: string | null;
  note_created_at?: string | null;
  birth_date?: string | null;
  school_name?: string | null;
  school_level?: string | null;
  school_program?: string | null;
  graduation_year?: string | null;
};

type Comment = {
  id: string;
  photo_id: string;
  author_name: string;
  content: string;
  created_at: string;
  admin_reply: string | null;
  admin_reply_at: string | null;
};

const Admin = () => {
  const [session, setSession] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "visual" | "stories" | "works" | "about" | "settings">("overview");
  const [siteSettings, setSiteSettings] = useState<{ id: string; hero_bg_type: string; hero_bg_url: string | null } | null>(null);

  const [photos, setPhotos] = useState<VisualPhoto[]>([]);
  const [projects, setProjects] = useState<WorksProject[]>([]);
  const [aboutData, setAboutData] = useState<AboutContent | null>(null);
  const [commentCounts, setCommentCounts] = useState<Record<string, number>>({});
  const [reactionCounts, setReactionCounts] = useState<Record<string, number>>({});
  const [allComments, setAllComments] = useState<Comment[]>([]);
  const [uploading, setUploading] = useState(false);

  const checkAdmin = useCallback(async (userId: string) => {
    const { data } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
    return !!data;
  }, []);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        checkAdmin(session.user.id).then(setIsAdmin);
      } else {
        setIsAdmin(false);
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) checkAdmin(session.user.id).then(setIsAdmin);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [checkAdmin]);

  const fetchData = useCallback(async () => {
    const [photosRes, projectsRes, aboutRes, commentsRes, reactionsRes, settingsRes] = await Promise.all([
      supabase.from("visual_photos").select("*").order("display_order"),
      supabase.from("works_projects").select("*").order("display_order"),
      supabase.from("about_content").select("*").limit(1).single(),
      supabase.from("photo_comments").select("*").order("created_at", { ascending: true }),
      supabase.from("photo_reactions").select("photo_id"),
      supabase.from("site_settings").select("*").limit(1).single(),
    ]);
    if (photosRes.data) setPhotos(photosRes.data as unknown as VisualPhoto[]);
    if (projectsRes.data) setProjects(projectsRes.data as unknown as WorksProject[]);
    if (aboutRes.data) setAboutData(aboutRes.data as unknown as AboutContent);
    if (commentsRes.data) setAllComments(commentsRes.data as unknown as Comment[]);
    if (settingsRes.data) setSiteSettings(settingsRes.data as any);

    const cc: Record<string, number> = {};
    (commentsRes.data || []).forEach((c: any) => { cc[c.photo_id] = (cc[c.photo_id] || 0) + 1; });
    setCommentCounts(cc);

    const rc: Record<string, number> = {};
    (reactionsRes.data || []).forEach((r: any) => { rc[r.photo_id] = (rc[r.photo_id] || 0) + 1; });
    setReactionCounts(rc);
  }, []);

  useEffect(() => {
    if (isAdmin) fetchData();
  }, [isAdmin, fetchData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (isSignup) {
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
      if (error) setError(error.message);
      else toast.success("Account created!");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(error.message);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setIsAdmin(false);
  };

  const uploadImage = async (file: File, folder: string): Promise<string | null> => {
    const ext = file.name.split(".").pop();
    const path = `${folder}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("portfolio-media").upload(path, file);
    if (error) { toast.error("Upload failed: " + error.message); return null; }
    const { data } = supabase.storage.from("portfolio-media").getPublicUrl(path);
    return data.publicUrl;
  };

  const handleAddPhoto = async (
    files: File[],
    title: string,
    description: string,
    musicUrl: string,
    musicTitle: string,
  ) => {
    setUploading(true);
    const urls: string[] = [];
    for (const file of files) {
      const url = await uploadImage(file, "visual");
      if (url) urls.push(url);
    }
    if (urls.length > 0) {
      const mediaType = files[0].type.startsWith("video/") ? "video" : "image";
      const postKind = mediaType === "video" ? "reel" : urls.length > 1 ? "carousel" : "photo";
      await supabase.from("visual_photos").insert({
        title,
        description,
        image_url: urls[0],
        media_urls: urls,
        display_order: photos.length,
        media_type: mediaType,
        post_kind: postKind,
        music_url: musicUrl.trim() || null,
        music_title: musicTitle.trim() || null,
        music_platform: musicUrl.trim() ? detectPlatform(musicUrl.trim()) : null,
      } as any);
      toast.success(`${mediaType === "video" ? "Reel" : postKind === "carousel" ? "Carousel" : "Photo"} posted`);
      fetchData();
    }
    setUploading(false);
  };


  const handleDeletePhoto = async (id: string, imageUrl: string) => {
    const path = imageUrl.split("/portfolio-media/")[1];
    if (path) await supabase.storage.from("portfolio-media").remove([path]);
    await supabase.from("visual_photos").delete().eq("id", id);
    toast.success("Photo deleted");
    fetchData();
  };

  const handleTogglePhoto = async (id: string, field: "is_enabled" | "comments_enabled", value: boolean) => {
    await supabase.from("visual_photos").update({ [field]: value } as any).eq("id", id);
    toast.success("Updated");
    fetchData();
  };

  const handleUpdatePhoto = async (id: string, updates: Partial<VisualPhoto>) => {
    const payload: any = { ...updates };
    if ("music_url" in payload) {
      const url = (payload.music_url || "").trim();
      payload.music_url = url || null;
      payload.music_platform = url ? detectPlatform(url) : null;
    }
    if ("music_title" in payload) payload.music_title = (payload.music_title || "").trim() || null;
    const { error } = await supabase.from("visual_photos").update(payload).eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Post updated");
    fetchData();
  };

  const handleReplyComment = async (commentId: string, reply: string) => {
    await supabase.from("photo_comments").update({ admin_reply: reply, admin_reply_at: new Date().toISOString() } as any).eq("id", commentId);
    toast.success("Reply sent");
    fetchData();
  };

  const handleAddProject = async (project: Omit<WorksProject, "id" | "display_order">) => {
    await supabase.from("works_projects").insert({ ...project, display_order: projects.length } as any);
    toast.success("Project added");
    fetchData();
  };

  const handleDeleteProject = async (id: string) => {
    await supabase.from("works_projects").delete().eq("id", id);
    toast.success("Project deleted");
    fetchData();
  };

  const handleUpdateProject = async (id: string, updates: Partial<WorksProject>) => {
    await supabase.from("works_projects").update(updates as any).eq("id", id);
    toast.success("Project updated");
    fetchData();
  };

  const handleSaveAbout = async (data: Omit<AboutContent, "id">) => {
    if (aboutData?.id) {
      await supabase.from("about_content").update(data as any).eq("id", aboutData.id);
    } else {
      await supabase.from("about_content").insert(data as any);
    }
    toast.success("About content saved");
    fetchData();
  };

  if (loading) {
    return (
      <section className="min-h-screen bg-neutral-950 text-white flex items-center justify-center">
        <p className="text-white/50 text-sm">Loading...</p>
      </section>
    );
  }

  if (!session || !isAdmin) {
    return (
      <section className="min-h-screen bg-neutral-950 text-white flex items-center justify-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-sm px-8">
          <h2 className="text-2xl font-display font-bold mb-8 tracking-wide">Admin</h2>
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="text-xs text-white/40 uppercase tracking-[0.2em] block mb-2">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none transition-colors" />
            </div>
            <div>
              <label className="text-xs text-white/40 uppercase tracking-[0.2em] block mb-2">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none transition-colors" />
            </div>
            {error && <p className="text-red-400 text-xs">{error}</p>}
            {session && !isAdmin && <p className="text-red-400 text-xs">Access denied. Admin role required.</p>}
            <button type="submit" className="w-full border border-white/40 py-3 text-sm tracking-[0.2em] uppercase hover:bg-white/10 transition-colors">
              {isSignup ? "Sign Up" : "Login"}
            </button>
            <button type="button" onClick={() => { setIsSignup(!isSignup); setError(""); }}
              className="w-full text-xs text-white/40 py-2 hover:text-white/60 transition-colors">
              {isSignup ? "Already have an account? Login" : "Need an account? Sign Up"}
            </button>
          </form>
        </motion.div>
      </section>
    );
  }

  const totalComments = Object.values(commentCounts).reduce((a, b) => a + b, 0);
  const totalReactions = Object.values(reactionCounts).reduce((a, b) => a + b, 0);
  const enabledPhotos = photos.filter((p) => p.is_enabled).length;

  return (
    <section className="min-h-screen bg-neutral-950 text-white pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-8 md:px-12">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-2xl font-display font-bold tracking-wide">Dashboard</h2>
          <button onClick={handleLogout} className="flex items-center gap-2 text-xs text-white/40 border border-white/20 px-4 py-2 hover:text-white/70 hover:border-white/40 transition-colors uppercase tracking-[0.2em]">
            <LogOut className="w-3 h-3" /> Logout
          </button>
        </div>

        <div className="flex gap-1 mb-10 border-b border-white/10 overflow-x-auto">
          {[
            { key: "overview" as const, label: "Overview", icon: LayoutDashboard },
            { key: "visual" as const, label: "Visual", icon: Camera },
            { key: "works" as const, label: "Works", icon: Briefcase },
            { key: "about" as const, label: "About", icon: User },
            { key: "stories" as const, label: "Stories", icon: Clock },
            { key: "settings" as const, label: "Settings", icon: Settings },
          ].map((tab) => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-5 py-3 text-xs tracking-[0.15em] uppercase transition-colors border-b-2 -mb-[1px] whitespace-nowrap ${
                activeTab === tab.key ? "text-white border-white" : "text-white/40 border-transparent hover:text-white/60"
              }`}>
              <tab.icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "overview" && (
          <OverviewTab
            photos={photos} projects={projects} aboutData={aboutData}
            totalComments={totalComments} totalReactions={totalReactions} enabledPhotos={enabledPhotos}
          />
        )}
        {activeTab === "visual" && (
          <VisualTab photos={photos} onAdd={handleAddPhoto} onDelete={handleDeletePhoto}
            onToggle={handleTogglePhoto} onUpdate={handleUpdatePhoto} uploading={uploading}
            commentCounts={commentCounts} reactionCounts={reactionCounts}
            allComments={allComments} onReply={handleReplyComment} />
        )}
        {activeTab === "works" && <WorksTab projects={projects} onAdd={handleAddProject} onDelete={handleDeleteProject} onUpdate={handleUpdateProject} uploadImage={uploadImage} />}
        {activeTab === "about" && <AboutTab data={aboutData} onSave={handleSaveAbout} uploadImage={uploadImage} />}
        {activeTab === "stories" && <StoriesTab uploadImage={uploadImage} />}
        {activeTab === "settings" && <SettingsTab settings={siteSettings} uploadImage={uploadImage} onSaved={fetchData} />}
      </div>
    </section>
  );
};

// Overview Tab
const OverviewTab = ({ photos, projects, aboutData, totalComments, totalReactions, enabledPhotos }: {
  photos: VisualPhoto[];
  projects: WorksProject[];
  aboutData: AboutContent | null;
  totalComments: number;
  totalReactions: number;
  enabledPhotos: number;
}) => {
  const stats = [
    { label: "Total Photos", value: photos.length, icon: Camera },
    { label: "Visible Photos", value: enabledPhotos, icon: Eye },
    { label: "Projects", value: projects.length, icon: Briefcase },
    { label: "Comments", value: totalComments, icon: MessageSquare },
    { label: "Reactions", value: totalReactions, icon: Heart },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="border border-white/10 p-5 text-center">
            <stat.icon className="w-5 h-5 text-white/30 mx-auto mb-3" />
            <p className="text-2xl font-display font-bold text-white mb-1">{stat.value}</p>
            <p className="text-[10px] text-white/40 uppercase tracking-[0.2em]">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="border border-white/10 p-6">
        <h3 className="text-xs text-white/40 uppercase tracking-[0.2em] mb-6">Profile Overview</h3>
        <div className="flex items-start gap-6">
          {aboutData?.profile_image_url && (
            <img src={aboutData.profile_image_url} alt="Profile" className="w-20 h-20 object-cover grayscale flex-shrink-0" />
          )}
          <div className="flex-1 min-w-0">
            <h4 className="text-lg font-display font-bold text-white mb-1">Shawn Enzo J. Gimena</h4>
            <p className="text-xs text-white/40 mb-3">{aboutData?.tagline || "Developer. Student. Creator."}</p>
            <p className="text-xs text-white/30">{aboutData?.email || "enzogimena.shawn@gmail.com"}</p>
            {aboutData?.bio_paragraphs?.[0] && (
              <p className="text-sm text-white/50 mt-3 line-clamp-2">{aboutData.bio_paragraphs[0]}</p>
            )}
          </div>
        </div>
      </div>

      {photos.length > 0 && (
        <div>
          <h3 className="text-xs text-white/40 uppercase tracking-[0.2em] mb-4">Recent Photos</h3>
          <div className="grid grid-cols-4 gap-3">
            {photos.slice(0, 4).map((photo) => (
              <div key={photo.id} className="relative aspect-square overflow-hidden border border-white/10">
                <img src={photo.image_url} alt={photo.title} className="w-full h-full object-cover" />
                {!photo.is_enabled && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <EyeOff className="w-4 h-4 text-white/40" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Visual Tab
const VisualTab = ({ photos, onAdd, onDelete, onToggle, onUpdate, uploading, commentCounts, reactionCounts, allComments, onReply }: {
  photos: VisualPhoto[];
  onAdd: (files: File[], title: string, description: string, musicUrl: string, musicTitle: string) => Promise<void>;
  onDelete: (id: string, imageUrl: string) => Promise<void>;
  onToggle: (id: string, field: "is_enabled" | "comments_enabled", value: boolean) => Promise<void>;
  onUpdate: (id: string, updates: Partial<VisualPhoto>) => Promise<void>;
  uploading: boolean;
  commentCounts: Record<string, number>;
  reactionCounts: Record<string, number>;
  allComments: Comment[];
  onReply: (commentId: string, reply: string) => Promise<void>;
}) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [musicUrl, setMusicUrl] = useState("");
  const [musicTitle, setMusicTitle] = useState("");
  const [expandedPhoto, setExpandedPhoto] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState({ title: "", description: "", music_url: "", music_title: "" });

  const startEdit = (photo: VisualPhoto) => {
    setEditingId(photo.id);
    setEditDraft({
      title: photo.title || "",
      description: photo.description || "",
      music_url: photo.music_url || "",
      music_title: photo.music_title || "",
    });
  };

  const saveEdit = async (id: string) => {
    await onUpdate(id, editDraft as Partial<VisualPhoto>);
    setEditingId(null);
  };
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (files.length === 0) return toast.error("Select at least one image or video");
    await onAdd(files, title, description, musicUrl, musicTitle);
    setTitle("");
    setDescription("");
    setMusicUrl("");
    setMusicTitle("");
    setFiles([]);
  };

  const handleReply = async (commentId: string) => {
    if (!replyText.trim()) return;
    await onReply(commentId, replyText.trim());
    setReplyText("");
    setReplyingTo(null);
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="border border-white/10 p-6 mb-8 space-y-4">
        <h3 className="text-xs text-white/40 uppercase tracking-[0.2em] mb-4">New Post — photo, carousel, reel or photo + music</h3>
        <input type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)}
          className="w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none" />
        <input type="text" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)}
          className="w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none" />
        <div className="grid sm:grid-cols-2 gap-4">
          <input type="url" placeholder="Music link (YouTube / Spotify / SoundCloud)" value={musicUrl} onChange={(e) => setMusicUrl(e.target.value)}
            className="w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none" />
          <input type="text" placeholder="Track name (shown on the audio ribbon)" value={musicTitle} onChange={(e) => setMusicTitle(e.target.value)}
            className="w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none" />
        </div>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 border border-white/20 px-4 py-3 text-sm text-white/60 cursor-pointer hover:border-white/40 transition-colors flex-1">
            {files[0]?.type.startsWith("video/") ? <Video className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
            {files.length === 0
              ? "Choose image(s) or a video..."
              : files.length === 1 ? files[0].name : `${files.length} images (carousel)`}
            <input type="file" multiple accept="image/*,video/*" onChange={(e) => setFiles(Array.from(e.target.files || []))} className="hidden" />
          </label>
          <button type="submit" disabled={uploading} className="border border-white/40 px-6 py-3 text-sm tracking-[0.15em] uppercase hover:bg-white/10 transition-colors disabled:opacity-30">
            {uploading ? "Uploading..." : "Add"}
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {photos.map((photo) => {
          const photoComments = allComments.filter(c => c.photo_id === photo.id);
          return (
            <div key={photo.id} className={`border p-4 transition-colors ${photo.is_enabled ? "border-white/10" : "border-white/5 opacity-50"}`}>
              <div className="flex gap-4 items-start">
                {photo.media_type === "video" ? (
                  <video src={photo.image_url} className="w-20 h-20 object-cover flex-shrink-0 bg-black" muted />
                ) : (
                  <img src={photo.image_url} alt={photo.title} className="w-20 h-20 object-cover flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white font-medium truncate">{photo.title || "Untitled"}</p>
                  <p className="text-xs text-white/40 truncate mt-0.5">{photo.description || "No description"}</p>
                  <div className="flex items-center gap-4 mt-3 flex-wrap">
                    <button
                      onClick={() => onToggle(photo.id, "is_enabled", !photo.is_enabled)}
                      className={`flex items-center gap-1.5 text-[10px] uppercase tracking-wider transition-colors ${photo.is_enabled ? "text-green-400" : "text-white/30"}`}
                    >
                      {photo.is_enabled ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      {photo.is_enabled ? "Visible" : "Hidden"}
                    </button>
                    <button
                      onClick={() => onToggle(photo.id, "comments_enabled", !photo.comments_enabled)}
                      className={`flex items-center gap-1.5 text-[10px] uppercase tracking-wider transition-colors ${photo.comments_enabled ? "text-blue-400" : "text-white/30"}`}
                    >
                      <MessageSquare className="w-3 h-3" />
                      Comments {photo.comments_enabled ? "On" : "Off"}
                    </button>
                    <span className="flex items-center gap-1 text-[10px] text-white/30">
                      <Heart className="w-3 h-3" /> {reactionCounts[photo.id] || 0}
                    </span>
                    <button
                      onClick={() => setExpandedPhoto(expandedPhoto === photo.id ? null : photo.id)}
                      className="flex items-center gap-1 text-[10px] text-white/30 hover:text-white/60 transition-colors"
                    >
                      <MessageSquare className="w-3 h-3" /> {commentCounts[photo.id] || 0} comments
                    </button>
                    <button
                      onClick={() => (editingId === photo.id ? setEditingId(null) : startEdit(photo))}
                      className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-white/40 hover:text-white transition-colors"
                    >
                      <Pencil className="w-3 h-3" /> {editingId === photo.id ? "Cancel" : "Edit"}
                    </button>
                  </div>
                </div>
                <button onClick={() => onDelete(photo.id, photo.image_url)} className="p-2 text-white/30 hover:text-red-400 transition-colors flex-shrink-0">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {editingId === photo.id && (
                <div className="mt-4 border-t border-white/10 pt-4 space-y-3">
                  <h4 className="text-[10px] text-white/40 uppercase tracking-[0.2em]">Edit post</h4>
                  <input type="text" placeholder="Title" value={editDraft.title}
                    onChange={(e) => setEditDraft({ ...editDraft, title: e.target.value })}
                    className="w-full bg-transparent border border-white/20 px-3 py-2 text-sm text-white focus:border-white/50 outline-none" />
                  <textarea placeholder="Description" value={editDraft.description} rows={3}
                    onChange={(e) => setEditDraft({ ...editDraft, description: e.target.value })}
                    className="w-full bg-transparent border border-white/20 px-3 py-2 text-sm text-white focus:border-white/50 outline-none resize-y" />
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input type="url" placeholder="Music link (YouTube / Spotify / SoundCloud)" value={editDraft.music_url}
                      onChange={(e) => setEditDraft({ ...editDraft, music_url: e.target.value })}
                      className="w-full bg-transparent border border-white/20 px-3 py-2 text-sm text-white focus:border-white/50 outline-none" />
                    <input type="text" placeholder="Track name" value={editDraft.music_title}
                      onChange={(e) => setEditDraft({ ...editDraft, music_title: e.target.value })}
                      className="w-full bg-transparent border border-white/20 px-3 py-2 text-sm text-white focus:border-white/50 outline-none" />
                  </div>
                  <div className="flex items-center gap-3">
                    <button onClick={() => saveEdit(photo.id)}
                      className="border border-white/40 px-5 py-2 text-[10px] uppercase tracking-[0.15em] hover:bg-white/10 transition-colors">
                      Save
                    </button>
                    <button onClick={() => setEditingId(null)} className="text-[10px] uppercase tracking-[0.15em] text-white/40 hover:text-white transition-colors">
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Expandable comments section */}
              {expandedPhoto === photo.id && photoComments.length > 0 && (
                <div className="mt-4 border-t border-white/10 pt-4 space-y-3">
                  <h4 className="text-[10px] text-white/40 uppercase tracking-[0.2em]">Comments</h4>
                  {photoComments.map((comment) => (
                    <div key={comment.id} className="border border-white/5 p-3 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs">
                            <span className="text-white/60 font-medium">{comment.author_name}</span>
                            <span className="text-white/20 ml-2">{new Date(comment.created_at).toLocaleDateString()}</span>
                          </p>
                          <p className="text-xs text-white/40 mt-1">{comment.content}</p>
                        </div>
                        {!comment.admin_reply && (
                          <button
                            onClick={() => { setReplyingTo(replyingTo === comment.id ? null : comment.id); setReplyText(""); }}
                            className="text-white/30 hover:text-white/60 transition-colors flex-shrink-0 p-1"
                          >
                            <Reply className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {comment.admin_reply && (
                        <div className="ml-4 pl-3 border-l border-white/10">
                          <p className="text-[10px] text-white/30 mb-1">Admin reply · {comment.admin_reply_at ? new Date(comment.admin_reply_at).toLocaleDateString() : ""}</p>
                          <p className="text-xs text-white/50">{comment.admin_reply}</p>
                        </div>
                      )}

                      {replyingTo === comment.id && (
                        <div className="ml-4 flex gap-2">
                          <input
                            type="text"
                            placeholder="Write a reply..."
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleReply(comment.id)}
                            className="flex-1 bg-transparent border border-white/20 px-3 py-2 text-xs text-white focus:border-white/40 outline-none"
                            autoFocus
                          />
                          <button
                            onClick={() => handleReply(comment.id)}
                            className="border border-white/30 px-3 py-2 text-[10px] uppercase tracking-wider hover:bg-white/10 transition-colors"
                          >
                            Reply
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {photos.length === 0 && (
        <div className="text-center py-16 border border-white/10">
          <Camera className="w-10 h-10 text-white/20 mx-auto mb-4" />
          <p className="text-white/30 text-sm">No photos yet. Upload your first one above.</p>
        </div>
      )}
    </div>
  );
};

// Works Tab
const WorksTab = ({ projects, onAdd, onDelete, onUpdate, uploadImage }: {
  projects: WorksProject[];
  onAdd: (project: Omit<WorksProject, "id" | "display_order">) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onUpdate: (id: string, updates: Partial<WorksProject>) => Promise<void>;
  uploadImage: (file: File, folder: string) => Promise<string | null>;
}) => {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [link, setLink] = useState("");
  const [category, setCategory] = useState<string>("project");
  const [customCategory, setCustomCategory] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return toast.error("Title required");
    setUploading(true);
    let imageUrl: string | null = null;
    if (imageFile) {
      imageUrl = await uploadImage(imageFile, "works");
    }
    const finalCategory = (category === "__custom" ? customCategory.trim() : category) || "project";
    await onAdd({ title, description, tags: tags.split(",").map((t) => t.trim()).filter(Boolean), link, image_url: imageUrl, category: finalCategory });
    setTitle(""); setDescription(""); setTags(""); setLink(""); setImageFile(null); setCategory("project"); setCustomCategory("");
    setShowForm(false);
    setUploading(false);
  };

  const handleProjectImageUpload = async (projectId: string, file: File) => {
    const url = await uploadImage(file, "works");
    if (url) await onUpdate(projectId, { image_url: url } as any);
  };

  return (
    <div>
      <button onClick={() => setShowForm(!showForm)}
        className="flex items-center gap-2 border border-white/30 px-5 py-3 text-xs tracking-[0.15em] uppercase hover:bg-white/10 transition-colors mb-6">
        <Plus className="w-3.5 h-3.5" /> Add Project
      </button>

      {showForm && (
        <form onSubmit={handleSubmit} className="border border-white/10 p-6 mb-8 space-y-4">
          <input type="text" placeholder="Project title" value={title} onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none" />
          <input type="text" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none" />
          <input type="text" placeholder="Tags (comma separated)" value={tags} onChange={(e) => setTags(e.target.value)}
            className="w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none" />
          <div className="flex gap-2">
            <select value={category} onChange={(e) => setCategory(e.target.value)}
              className="flex-1 bg-black border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none capitalize">
              {PROJECT_CATEGORIES.map((c) => (
                <option key={c} value={c} className="bg-black">{c}</option>
              ))}
              <option value="__custom" className="bg-black">Custom…</option>
            </select>
            {category === "__custom" && (
              <input type="text" placeholder="Custom category" value={customCategory} onChange={(e) => setCustomCategory(e.target.value)}
                className="flex-1 bg-transparent border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none" />
            )}
          </div>
          <input type="url" placeholder="Project URL" value={link} onChange={(e) => setLink(e.target.value)}
            className="w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none" />
          <label className="flex items-center gap-2 border border-white/20 px-4 py-3 text-sm text-white/60 cursor-pointer hover:border-white/40 transition-colors">
            <Image className="w-4 h-4" />
            {imageFile ? imageFile.name : "Project image (optional)"}
            <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} className="hidden" />
          </label>
          <div className="flex gap-3">
            <button type="submit" disabled={uploading} className="border border-white/40 px-6 py-3 text-xs tracking-[0.15em] uppercase hover:bg-white/10 transition-colors disabled:opacity-30">
              {uploading ? "Saving..." : "Save"}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="px-6 py-3 text-xs text-white/40 tracking-[0.15em] uppercase hover:text-white/60 transition-colors">Cancel</button>
          </div>
        </form>
      )}

      <div className="space-y-2">
        {projects.map((project, i) => (
          <div key={project.id} className="border border-white/10 p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <GripVertical className="w-4 h-4 text-white/20 flex-shrink-0" />
              {project.image_url && (
                <img src={project.image_url} alt={project.title} className="w-14 h-14 object-cover flex-shrink-0 border border-white/10" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm text-white font-medium truncate">{String(i + 1).padStart(2, "0")} — {project.title}</p>
                <p className="text-xs text-white/40 truncate">{project.description}</p>
                <div className="flex gap-2 mt-1 items-center flex-wrap">
                  <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 border border-white/20 text-white/60">
                    {project.category || "project"}
                  </span>
                  {project.tags?.map((tag) => (
                    <span key={tag} className="text-[10px] text-white/30 uppercase tracking-wider">{tag}</span>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <select
                value={project.category || "project"}
                onChange={(e) => onUpdate(project.id, { category: e.target.value } as any)}
                className="bg-black border border-white/20 px-2 py-1 text-[10px] uppercase tracking-wider text-white/70 focus:border-white/50 outline-none"
              >
                {PROJECT_CATEGORIES.map((c) => (
                  <option key={c} value={c} className="bg-black">{c}</option>
                ))}
                {project.category && !PROJECT_CATEGORIES.includes(project.category as any) && (
                  <option value={project.category} className="bg-black">{project.category}</option>
                )}
              </select>
              <label className="p-2 text-white/30 hover:text-white/60 transition-colors cursor-pointer">
                <Image className="w-4 h-4" />
                <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && handleProjectImageUpload(project.id, e.target.files[0])} className="hidden" />
              </label>
              <button onClick={() => onDelete(project.id)} className="p-2 text-white/30 hover:text-red-400 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {projects.length === 0 && (
        <div className="text-center py-16 border border-white/10">
          <Briefcase className="w-10 h-10 text-white/20 mx-auto mb-4" />
          <p className="text-white/30 text-sm">No projects yet.</p>
        </div>
      )}
    </div>
  );
};

// About Tab
const AboutTab = ({ data, onSave, uploadImage }: {
  data: AboutContent | null;
  onSave: (data: Omit<AboutContent, "id">) => Promise<void>;
  uploadImage: (file: File, folder: string) => Promise<string | null>;
}) => {
  const [bio, setBio] = useState("");
  const [emailVal, setEmailVal] = useState("");
  const [tagline, setTagline] = useState("");
  const [usernameVal, setUsernameVal] = useState("");
  const [displayNameVal, setDisplayNameVal] = useState("");
  const [websiteVal, setWebsiteVal] = useState("");
  const [githubVal, setGithubVal] = useState("");
  const [instagramVal, setInstagramVal] = useState("");
  const [facebookVal, setFacebookVal] = useState("");
  const [skills, setSkills] = useState<{ title: string; skills: string[] }[]>([]);
  const [profileUrl, setProfileUrl] = useState("");
  const [bannerUrl, setBannerUrl] = useState("");
  const [bannerType, setBannerType] = useState("image");
  const [musicUrlVal, setMusicUrlVal] = useState("");
  const [musicTitleVal, setMusicTitleVal] = useState("");
  const [noteVal, setNoteVal] = useState("");
  const [birthDateVal, setBirthDateVal] = useState("2009-09-29");
  const [schoolNameVal, setSchoolNameVal] = useState("");
  const [schoolLevelVal, setSchoolLevelVal] = useState("");
  const [schoolProgramVal, setSchoolProgramVal] = useState("");
  const [graduationYearVal, setGraduationYearVal] = useState("");
  const [noteStyleVal, setNoteStyleVal] = useState("plain");
  const [noteColorVal, setNoteColorVal] = useState("#ffffff");
  const [noteImageUrlVal, setNoteImageUrlVal] = useState("");
  const [noteMusicUrlVal, setNoteMusicUrlVal] = useState("");
  const [noteMusicTitleVal, setNoteMusicTitleVal] = useState("");
  const [noteImgUploading, setNoteImgUploading] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [bannerUploading, setBannerUploading] = useState(false);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (data && !initialized) {
      setBio(data.bio_paragraphs?.join("\n\n") || "");
      setEmailVal(data.email || "");
      setTagline(data.tagline || "");
      setUsernameVal(data.username || "");
      setDisplayNameVal(data.display_name || "");
      setWebsiteVal(data.website_url || "");
      setGithubVal(data.github_url || "");
      setInstagramVal(data.instagram_url || "");
      setFacebookVal(data.facebook_url || "");
      setBirthDateVal(data.birth_date || "2009-09-29");
      setSchoolNameVal(data.school_name || "");
      setSchoolLevelVal(data.school_level || "");
      setSchoolProgramVal(data.school_program || "");
      setGraduationYearVal(data.graduation_year || "");
      setSkills(data.skills || []);
      setProfileUrl(data.profile_image_url || "");
      setBannerUrl(data.banner_url || "");
      setBannerType(data.banner_type || "image");
      setMusicUrlVal(data.profile_music_url || "");
      setMusicTitleVal(data.profile_music_title || "");
      setNoteVal(data.note_text || "");
      setNoteStyleVal((data as any).note_style || "plain");
      setNoteColorVal((data as any).note_color || "#ffffff");
      setNoteImageUrlVal((data as any).note_image_url || "");
      setNoteMusicUrlVal((data as any).note_music_url || "");
      setNoteMusicTitleVal((data as any).note_music_title || "");
      setInitialized(true);
    }
  }, [data, initialized]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const hasNote = !!noteVal.trim() || !!noteImageUrlVal;
    await onSave({
      bio_paragraphs: bio.split("\n\n").map((p) => p.trim()).filter(Boolean),
      email: emailVal,
      tagline,
      skills: skills as any,
      profile_image_url: profileUrl,
      username: usernameVal || "enzo",
      display_name: displayNameVal || "Shawn Enzo J. Gimena",
      website_url: websiteVal || null,
      github_url: githubVal || null,
      instagram_url: instagramVal || null,
      facebook_url: facebookVal || null,
      banner_url: bannerUrl || null,
      banner_type: bannerType,
      profile_music_url: musicUrlVal || null,
      profile_music_title: musicTitleVal || null,
      note_text: noteVal.trim() || null,
      note_created_at: hasNote ? new Date().toISOString() : null,
      note_style: noteStyleVal,
      note_color: noteColorVal || null,
      note_image_url: noteImageUrlVal || null,
      note_music_url: noteMusicUrlVal || null,
      note_music_title: noteMusicTitleVal || null,
      birth_date: birthDateVal || null,
      school_name: schoolNameVal.trim() || null,
      school_level: schoolLevelVal.trim() || null,
      school_program: schoolProgramVal.trim() || null,
      graduation_year: graduationYearVal.trim() || null,
    } as any);
  };

  const handleProfileUpload = async (file: File) => {
    setUploading(true);
    const url = await uploadImage(file, "about");
    if (url) setProfileUrl(url);
    setUploading(false);
  };

  const handleNoteImageUpload = async (file: File) => {
    setNoteImgUploading(true);
    const url = await uploadImage(file, "notes");
    if (url) setNoteImageUrlVal(url);
    setNoteImgUploading(false);
  };


  const handleBannerUpload = async (file: File) => {
    setBannerUploading(true);
    const url = await uploadImage(file, "banners");
    if (url) {
      setBannerUrl(url);
      setBannerType(file.type.startsWith("video") ? "video" : "image");
    }
    setBannerUploading(false);
  };

  const addSkillCategory = () => setSkills([...skills, { title: "", skills: [] }]);

  const updateSkillCategory = (index: number, field: string, value: any) => {
    const updated = [...skills];
    if (field === "title") updated[index].title = value;
    if (field === "skills") updated[index].skills = value.split(",").map((s: string) => s.trim()).filter(Boolean);
    setSkills(updated);
  };

  const removeSkillCategory = (index: number) => setSkills(skills.filter((_, i) => i !== index));

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="text-xs text-white/40 uppercase tracking-[0.2em] block mb-2">Profile Photo</label>
        <div className="flex items-center gap-4">
          {profileUrl && <img src={profileUrl} alt="Profile" className="w-16 h-16 object-cover grayscale" />}
          <label className="flex items-center gap-2 border border-white/20 px-4 py-3 text-sm text-white/60 cursor-pointer hover:border-white/40 transition-colors">
            <Upload className="w-4 h-4" />
            {uploading ? "Uploading..." : "Upload photo"}
            <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && handleProfileUpload(e.target.files[0])} className="hidden" />
          </label>
        </div>
      </div>

      <div>
        <label className="text-xs text-white/40 uppercase tracking-[0.2em] block mb-2">Profile Banner (photo or video)</label>
        {bannerUrl && (
          <div className="relative mb-3 h-28 w-full overflow-hidden border border-white/10">
            {bannerType === "video" ? (
              <video src={bannerUrl} className="w-full h-full object-cover" autoPlay muted loop playsInline />
            ) : (
              <img src={bannerUrl} alt="Banner" className="w-full h-full object-cover" />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black" />
          </div>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 border border-white/20 px-4 py-3 text-sm text-white/60 cursor-pointer hover:border-white/40 transition-colors">
            <Upload className="w-4 h-4" />
            {bannerUploading ? "Uploading..." : "Upload banner"}
            <input type="file" accept="image/*,video/*" onChange={(e) => e.target.files?.[0] && handleBannerUpload(e.target.files[0])} className="hidden" />
          </label>
          {bannerUrl && (
            <button type="button" onClick={() => setBannerUrl("")} className="border border-white/20 px-4 py-3 text-sm text-white/50 hover:text-white transition-colors">
              Remove
            </button>
          )}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-white/40 uppercase tracking-[0.2em] block mb-2">Username</label>
          <input type="text" value={usernameVal} onChange={(e) => setUsernameVal(e.target.value)} placeholder="enzo"
            className="w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none" />
        </div>
        <div>
          <label className="text-xs text-white/40 uppercase tracking-[0.2em] block mb-2">Display Name</label>
          <input type="text" value={displayNameVal} onChange={(e) => setDisplayNameVal(e.target.value)} placeholder="Shawn Enzo J. Gimena"
            className="w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none" />
        </div>
      </div>

      <section className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.02] p-5">
        <div>
          <p className="text-[10px] uppercase tracking-[0.24em] text-sky-300/70">Student profile</p>
          <h3 className="mt-1 text-base font-semibold text-white">School and education</h3>
          <p className="mt-1 text-xs text-white/40">These details appear on the public profile.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-xs text-white/50">
            Birth date
            <input type="date" value={birthDateVal} onChange={(e) => setBirthDateVal(e.target.value)}
              className="mt-2 w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none" />
          </label>
          <label className="text-xs text-white/50">
            School or college
            <input type="text" value={schoolNameVal} onChange={(e) => setSchoolNameVal(e.target.value)} placeholder="School name"
              className="mt-2 w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white placeholder:text-white/25 focus:border-white/50 outline-none" />
          </label>
          <label className="text-xs text-white/50">
            Grade or year level
            <input type="text" value={schoolLevelVal} onChange={(e) => setSchoolLevelVal(e.target.value)} placeholder="Your current year level"
              className="mt-2 w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white placeholder:text-white/25 focus:border-white/50 outline-none" />
          </label>
          <label className="text-xs text-white/50">
            Program or strand
            <input type="text" value={schoolProgramVal} onChange={(e) => setSchoolProgramVal(e.target.value)} placeholder="Course, strand, or program"
              className="mt-2 w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white placeholder:text-white/25 focus:border-white/50 outline-none" />
          </label>
          <label className="text-xs text-white/50 sm:col-span-2">
            Graduation year
            <input type="text" inputMode="numeric" value={graduationYearVal} onChange={(e) => setGraduationYearVal(e.target.value)} placeholder="Optional"
              className="mt-2 w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white placeholder:text-white/25 focus:border-white/50 outline-none" />
          </label>
        </div>
      </section>

      <div>
        <label className="text-xs text-white/40 uppercase tracking-[0.2em] block mb-2">Website Link</label>
        <input type="url" value={websiteVal} onChange={(e) => setWebsiteVal(e.target.value)} placeholder="https://..."
          className="w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none" />
      </div>

      <div className="space-y-3">
        <label className="text-xs text-white/40 uppercase tracking-[0.2em] block">Profile Sound (YouTube / Spotify / SoundCloud link)</label>
        <input type="url" value={musicUrlVal} onChange={(e) => setMusicUrlVal(e.target.value)} placeholder="https://open.spotify.com/track/..."
          className="w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none" />
        <input type="text" value={musicTitleVal} onChange={(e) => setMusicTitleVal(e.target.value)} placeholder="Track name shown on the button"
          className="w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none" />
      </div>

      <div className="space-y-3">
        <label className="text-xs text-white/40 uppercase tracking-[0.2em] block">Note (small bubble on your profile, lasts 24 hours)</label>
        <input type="text" maxLength={80} value={noteVal} onChange={(e) => setNoteVal(e.target.value)} placeholder="What's on your mind?"
          className="w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none" />
        <p className="text-[11px] text-white/30">{noteVal.length}/80 — leave empty to remove the note.</p>

        <div className="flex flex-wrap gap-2">
          {[
            { id: "plain", label: "White" },
            { id: "dark", label: "Dark" },
            { id: "color", label: "My colour" },
            { id: "rgb", label: "RGB" },
            { id: "glow", label: "Glow" },
            { id: "shimmer", label: "Shimmer" },
          ].map((s) => (
            <button key={s.id} type="button" onClick={() => setNoteStyleVal(s.id)}
              className={`px-3 py-1.5 text-xs border ${noteStyleVal === s.id ? "border-white bg-white/15 text-white" : "border-white/20 text-white/60"}`}>
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[11px] text-white/40">Note colour</span>
          <input type="color" value={noteColorVal || "#ffffff"} onChange={(e) => setNoteColorVal(e.target.value)}
            className="w-10 h-8 bg-transparent border border-white/20" />
        </div>

        <div className="space-y-2">
          <span className="text-[11px] text-white/40 block">Note picture (optional)</span>
          {noteImageUrlVal && (
            <div className="flex items-center gap-3">
              <img src={noteImageUrlVal} alt="Note" className="w-16 h-16 object-cover rounded" />
              <button type="button" onClick={() => setNoteImageUrlVal("")} className="text-[11px] text-white/50 underline">Remove</button>
            </div>
          )}
          <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleNoteImageUpload(f); }}
            className="text-xs text-white/60" />
          {noteImgUploading && <p className="text-[11px] text-white/40">Uploading…</p>}
        </div>

        <input type="url" value={noteMusicUrlVal} onChange={(e) => setNoteMusicUrlVal(e.target.value)} placeholder="Note sound link (YouTube / Spotify / SoundCloud)"
          className="w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none" />
        <input type="text" value={noteMusicTitleVal} onChange={(e) => setNoteMusicTitleVal(e.target.value)} placeholder="Sound name shown in the note"
          className="w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none" />
      </div>


      <div>
        <label className="text-xs text-white/40 uppercase tracking-[0.2em] block mb-2">Tagline</label>
        <input type="text" value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="Developer. Student. Creator."
          className="w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none" />
      </div>


      <div>
        <label className="text-xs text-white/40 uppercase tracking-[0.2em] block mb-2">Email</label>
        <input type="email" value={emailVal} onChange={(e) => setEmailVal(e.target.value)}
          className="w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none" />
      </div>

      <div>
        <label className="text-xs text-white/40 uppercase tracking-[0.2em] block mb-2">Bio (separate paragraphs with blank line)</label>
        <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={10}
          className="w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none resize-none" />
      </div>

      <div className="space-y-4">
        <label className="text-xs text-white/40 uppercase tracking-[0.2em] block">Social Links</label>
        <input type="url" value={githubVal} onChange={(e) => setGithubVal(e.target.value)} placeholder="GitHub URL"
          className="w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none" />
        <input type="url" value={instagramVal} onChange={(e) => setInstagramVal(e.target.value)} placeholder="Instagram URL"
          className="w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none" />
        <input type="url" value={facebookVal} onChange={(e) => setFacebookVal(e.target.value)} placeholder="Facebook URL"
          className="w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none" />
      </div>

      <button type="submit" className="border border-white/40 px-8 py-3 text-sm tracking-[0.2em] uppercase hover:bg-white/10 transition-colors">
        Save About
      </button>
    </form>
  );
};

// Settings Tab
const SettingsTab = ({ settings, uploadImage, onSaved }: {
  settings: { id: string; hero_bg_type: string; hero_bg_url: string | null } | null;
  uploadImage: (file: File, folder: string) => Promise<string | null>;
  onSaved: () => void;
}) => {
  const [bgType, setBgType] = useState(settings?.hero_bg_type || "image");
  const [bgUrl, setBgUrl] = useState(settings?.hero_bg_url || "");
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    const url = await uploadImage(file, "backgrounds");
    if (url) setBgUrl(url);
    setUploading(false);
  };

  const handleSave = async () => {
    if (!settings?.id) return;
    await supabase.from("site_settings").update({
      hero_bg_type: bgType,
      hero_bg_url: bgUrl || null,
      updated_at: new Date().toISOString(),
    } as any).eq("id", settings.id);
    toast.success("Background settings saved");
    onSaved();
  };

  return (
    <div className="space-y-8">
      <div className="border border-white/10 p-6 space-y-6">
        <h3 className="text-xs text-white/40 uppercase tracking-[0.2em] mb-4">Hero Background</h3>

        <div>
          <label className="text-xs text-white/40 uppercase tracking-[0.2em] block mb-3">Type</label>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setBgType("image")}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs tracking-[0.15em] uppercase border transition-colors ${
                bgType === "image" ? "border-white text-white" : "border-white/20 text-white/40 hover:border-white/40"
              }`}
            >
              <Image className="w-3.5 h-3.5" /> Image
            </button>
            <button
              type="button"
              onClick={() => setBgType("video")}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs tracking-[0.15em] uppercase border transition-colors ${
                bgType === "video" ? "border-white text-white" : "border-white/20 text-white/40 hover:border-white/40"
              }`}
            >
              <Video className="w-3.5 h-3.5" /> Video
            </button>
          </div>
        </div>

        <div>
          <label className="text-xs text-white/40 uppercase tracking-[0.2em] block mb-2">
            Upload {bgType === "video" ? "Video" : "Image"}
          </label>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 px-4 py-2.5 border border-white/20 text-xs text-white/50 hover:border-white/40 hover:text-white/70 cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5" />
              {uploading ? "Uploading..." : "Choose File"}
              <input
                type="file"
                accept={bgType === "video" ? "video/*" : "image/*"}
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
              />
            </label>
          </div>
        </div>

        <div>
          <label className="text-xs text-white/40 uppercase tracking-[0.2em] block mb-2">Or paste URL</label>
          <input
            type="text"
            value={bgUrl}
            onChange={(e) => setBgUrl(e.target.value)}
            placeholder={bgType === "video" ? "https://example.com/video.mp4" : "https://example.com/image.jpg"}
            className="w-full bg-transparent border border-white/20 px-4 py-3 text-sm text-white focus:border-white/50 outline-none"
          />
        </div>

        {bgUrl && (
          <div>
            <label className="text-xs text-white/40 uppercase tracking-[0.2em] block mb-2">Preview</label>
            {bgType === "video" ? (
              <video src={bgUrl} className="w-full max-w-md aspect-video object-cover border border-white/10" autoPlay muted loop playsInline />
            ) : (
              <img src={bgUrl} alt="Preview" className="w-full max-w-md aspect-video object-cover border border-white/10" />
            )}
          </div>
        )}

        <button
          type="button"
          onClick={handleSave}
          className="border border-white/40 px-8 py-3 text-sm tracking-[0.2em] uppercase hover:bg-white/10 transition-colors"
        >
          Save Background
        </button>
      </div>
    </div>
  );
};

export default Admin;
