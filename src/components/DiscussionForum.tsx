import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MessageSquare, Plus, Search, Tag, User, Clock, ArrowRight, CornerDownRight, HelpCircle } from "lucide-react";
import { DiscussionPost, User as UserType } from "../types";

interface DiscussionForumProps {
  user: UserType;
  discussions: DiscussionPost[];
  onCreatePost: (title: string, content: string, category: string) => Promise<void>;
  onAddComment: (postId: string, content: string) => Promise<void>;
}

export default function DiscussionForum({
  user,
  discussions,
  onCreatePost,
  onAddComment
}: DiscussionForumProps) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

  // Post Creator States
  const [showCreator, setShowCreator] = useState(false);
  const [postTitle, setPostTitle] = useState("");
  const [postContent, setPostContent] = useState("");
  const [postCategory, setPostCategory] = useState("React Help");

  // Comment reply state
  const [replyContent, setReplyContent] = useState("");

  const categories = ["All", "React Help", "Data Analysis", "Artificial Intelligence", "Resources", "General Study"];

  const filteredPosts = discussions.filter(d => {
    const matchesSearch = d.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          d.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === "All" || d.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const selectedPost = discussions.find(d => d.id === selectedPostId);

  const handleCreatePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle.trim() || !postContent.trim()) return;
    await onCreatePost(postTitle, postContent, postCategory);
    setPostTitle("");
    setPostContent("");
    setShowCreator(false);
  };

  const handleAddCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyContent.trim() || !selectedPostId) return;
    await onAddComment(selectedPostId, replyContent);
    setReplyContent("");
  };

  return (
    <div className="space-y-6 font-sans">
      {!selectedPostId && (
        <div className="glass-panel p-6 rounded-3xl relative overflow-hidden flex flex-col md:flex-row gap-5 items-center justify-between">
          <div className="glass-reflection absolute inset-0 pointer-events-none" />
          <div className="w-full md:w-96 relative">
            <Search className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-on-surface-variant" />
            <input
              type="text"
              placeholder="Search community issues, advice..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3.5 py-3 bg-transparent border-b border-outline-variant py-2 text-on-surface text-sm focus:outline-none focus:border-tertiary focus:rounded-xl focus:px-3 focus:bg-surface-container-low/40 focus:ring-1 focus:ring-tertiary/40 transition-all duration-300"
            />
          </div>

          <div className="flex flex-wrap gap-2 justify-center z-10">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-geist font-bold uppercase tracking-wider cursor-pointer transition-all border ${
                  activeCategory === cat
                    ? "bg-secondary-container/30 border-secondary text-white shadow-md shadow-secondary/5"
                    : "bg-surface-container/30 border-white/5 text-on-surface-variant hover:bg-surface-container-high/40 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowCreator(!showCreator)}
            className="flex items-center gap-1.5 bg-gradient-to-r from-primary to-secondary text-surface font-geist font-bold uppercase tracking-wider text-xs px-5 py-3 rounded-xl transition-all cursor-pointer shadow-md shadow-primary/10 z-10"
          >
            <Plus className="h-4 w-4" /> Start Topic
          </button>
        </div>
      )}

      {/* Post Creator Dropdown Form */}
      <AnimatePresence>
        {showCreator && !selectedPostId && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <form onSubmit={handleCreatePostSubmit} className="glass-panel p-6 rounded-3xl relative overflow-hidden space-y-5">
              <div className="glass-reflection absolute inset-0 pointer-events-none" />
              <h3 className="text-sm font-geist font-bold text-white flex items-center gap-2 border-b border-white/5 pb-3">
                <MessageSquare className="h-5 w-5 text-primary" /> Formulate New Study Topic Thread
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 z-10">
                <div className="space-y-1.5">
                  <label className="block text-xs font-geist font-bold uppercase tracking-wider text-on-surface-variant">Thread Title</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g. Help needed resolving margin overlapping grids"
                    value={postTitle}
                    onChange={(e) => setPostTitle(e.target.value)}
                    className="block w-full bg-transparent border-b border-outline-variant py-2 text-on-surface text-sm focus:outline-none focus:border-tertiary focus:rounded-xl focus:px-3 focus:bg-surface-container-low/40 focus:ring-1 focus:ring-tertiary/40 transition-all duration-300"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-geist font-bold uppercase tracking-wider text-on-surface-variant">Classification Category</label>
                  <select
                    value={postCategory}
                    onChange={(e) => setPostCategory(e.target.value)}
                    className="block w-full bg-surface-container border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-tertiary focus:ring-1"
                  >
                    <option className="bg-surface-container">React Help</option>
                    <option className="bg-surface-container">Data Analysis</option>
                    <option className="bg-surface-container">Artificial Intelligence</option>
                    <option className="bg-surface-container">Resources</option>
                    <option className="bg-surface-container">General Study</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1.5 z-10">
                <label className="block text-xs font-geist font-bold uppercase tracking-wider text-on-surface-variant">Syllabus Details or Question</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Explain your queries or academic ideas in full. Paste code blocks if appropriate."
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  className="block w-full bg-transparent border-b border-outline-variant py-2 text-on-surface text-sm focus:outline-none focus:border-tertiary focus:rounded-xl focus:px-3 focus:bg-surface-container-low/40 focus:ring-1 focus:ring-tertiary/40 transition-all duration-300"
                />
              </div>
              <div className="flex gap-3 justify-end z-10">
                <button
                  type="button"
                  onClick={() => setShowCreator(false)}
                  className="text-on-surface-variant bg-surface-container-high/40 border border-white/5 px-4.5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-surface-container-highest cursor-pointer transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-gradient-to-r from-primary to-secondary text-surface px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer hover:brightness-110 active:scale-95 transition-all shadow-md shadow-primary/10"
                >
                  Publish Post
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Primary Posts List Grid or Individual expanded post */}
      {!selectedPostId ? (
        <div className="space-y-4">
          {filteredPosts.length === 0 ? (
            <div className="glass-panel py-16 text-center text-on-surface-variant text-xs flex flex-col items-center gap-2.5">
              <HelpCircle className="h-8 w-8 text-on-surface-variant/40 animate-pulse" />
              No peer discussions match filters yet.<br />Formulate the very first community thread today!
            </div>
          ) : (
            filteredPosts.map((post) => (
              <div
                key={post.id}
                className="glass-panel p-5 rounded-3xl relative overflow-hidden hover:border-white/10 transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-5"
              >
                <div className="glass-reflection absolute inset-0 pointer-events-none" />
                <div className="space-y-3 flex-1 min-w-0 z-10">
                  <div className="flex items-center gap-3.5 flex-wrap">
                    <span className="text-[9px] font-geist font-bold text-primary bg-primary-container/10 border border-primary/20 px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
                      <Tag className="h-2.5 w-2.5" /> {post.category}
                    </span>
                    <span className="text-[10px] text-on-surface-variant flex items-center gap-1 font-mono uppercase font-bold">
                      <User className="h-3 w-3 text-secondary" /> {post.authorName}
                    </span>
                    <span className="text-[10px] text-on-surface-variant flex items-center gap-1 font-mono uppercase font-bold">
                      <Clock className="h-3 w-3" /> {new Date(post.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 className="font-geist font-extrabold text-white text-base leading-snug truncate">
                    {post.title}
                  </h3>

                  <p className="text-on-surface-variant text-xs line-clamp-2 leading-relaxed h-8">
                    {post.content}
                  </p>
                </div>

                <div className="flex md:flex-col items-center gap-4 md:gap-2.5 text-right flex-shrink-0 w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-white/5 z-10">
                  <div className="flex items-center gap-1 text-on-surface font-geist font-bold text-[10px] uppercase tracking-wider py-1.5 px-3 bg-surface-container rounded-xl border border-white/5">
                    <MessageSquare className="h-3.5 w-3.5 text-primary" /> {post.comments.length} replies
                  </div>
                  <button
                    onClick={() => setSelectedPostId(post.id)}
                    className="ml-auto text-xs font-geist font-bold uppercase tracking-wider text-primary hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    Discuss Topic <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        /* INDIVIDUAL COMPREHENSIVE DISCUSSION POST VIEW */
        selectedPost && (
          <div className="space-y-5">
            <button
              onClick={() => setSelectedPostId(null)}
              className="text-xs font-geist font-bold uppercase tracking-wider text-on-surface-variant hover:text-white bg-surface-container border border-white/10 px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-sm cursor-pointer transition-all"
            >
              ← Back to Discussion Boards
            </button>

            <div className="glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden space-y-6">
              <div className="glass-reflection absolute inset-0 pointer-events-none" />
              {/* Heading Post */}
              <div className="space-y-4 pb-5 border-b border-white/5 z-10 relative">
                <div className="flex items-center gap-3 text-xs text-on-surface-variant font-mono font-bold uppercase tracking-wider">
                  <span className="text-[9px] font-geist font-bold text-white bg-primary-container/25 px-2.5 py-1 rounded-full uppercase tracking-wider">{selectedPost.category}</span>
                  <span className="flex items-center gap-1 text-secondary"><User className="h-3.5 w-3.5" /> {selectedPost.authorName}</span>
                  <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {new Date(selectedPost.createdAt).toLocaleString()}</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-geist font-extrabold text-white leading-tight">{selectedPost.title}</h2>
                <p className="text-on-surface text-sm whitespace-pre-wrap leading-relaxed pt-2">
                  {selectedPost.content}
                </p>
              </div>

              {/* Comments Reply List */}
              <div className="space-y-4 z-10 relative">
                <h3 className="text-xs font-geist font-bold uppercase tracking-wider text-on-surface-variant flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-primary" /> Syllabus Lecture replies ({selectedPost.comments.length})
                </h3>

                {selectedPost.comments.length === 0 ? (
                  <div className="text-center py-6 text-on-surface-variant text-xs italic">
                    No solutions or replies have been formulated for this thread. Help your classmate out!
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedPost.comments.map((comm) => {
                      return (
                        <div key={comm.id} className="p-4 border border-white/5 rounded-2xl bg-surface-container-low/30 flex gap-3.5 items-start">
                          <CornerDownRight className="h-4.5 w-4.5 text-primary flex-shrink-0 mt-0.5" />
                          <div className="space-y-1.5 flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-on-surface-variant">
                              <span className="text-white font-extrabold">{comm.authorName}</span>
                              <span className="text-white/20 select-none">•</span>
                              <span>{new Date(comm.createdAt).toLocaleString()}</span>
                            </div>
                            <p className="text-on-surface text-xs whitespace-pre-wrap leading-relaxed">{comm.content}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Reply Submitting Form */}
              <div className="z-10 relative">
                <FormReply onAddCommentSubmit={handleAddCommentSubmit} replyContent={replyContent} setReplyContent={setReplyContent} />
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
}

interface FormReplyProps {
  onAddCommentSubmit: (e: React.FormEvent) => void;
  replyContent: string;
  setReplyContent: (val: string) => void;
}

function FormReply({ onAddCommentSubmit, replyContent, setReplyContent }: FormReplyProps) {
  return (
    <form onSubmit={onAddCommentSubmit} className="pt-5 border-t border-white/5 space-y-3">
      <label className="block text-xs font-geist font-bold uppercase tracking-wider text-on-surface-variant" htmlFor="forum-reply-input">Contribute Peer Reply Solution</label>
      <textarea
        required
        id="forum-reply-input"
        rows={3}
        value={replyContent}
        onChange={(e) => setReplyContent(e.target.value)}
        placeholder="Type constructive answers, helpful tips, or useful reference code blocks here..."
        className="block w-full bg-transparent border-b border-outline-variant py-2 text-on-surface text-sm focus:outline-none focus:border-tertiary focus:rounded-xl focus:px-3 focus:bg-surface-container-low/40 focus:ring-1 focus:ring-tertiary/40 transition-all duration-300"
      />
      <div className="text-right">
        <button
          type="submit"
          id="submit-comment-reply"
          className="bg-gradient-to-r from-primary to-secondary text-surface font-geist font-bold uppercase tracking-wider text-xs py-2.5 px-5 rounded-xl cursor-pointer hover:brightness-110 active:scale-95 transition-all shadow-md shadow-primary/10"
        >
          Publish Reply
        </button>
      </div>
    </form>
  );
}
