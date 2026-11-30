import React, { useState } from 'react';
import { PortfolioData, WorkExperience, Education, Project, Certification } from '../types/portfolio';
import { User, Briefcase, GraduationCap, Code, Award, Share2, Plus, Trash2, ArrowRight, ArrowLeft, Check, Sparkles } from 'lucide-react';
import { FileUpload, FileItem } from './ui/file-upload-2';
import { CornerAccents } from './ui/corner-accents';

interface Props {
  initialData: Partial<PortfolioData>;
  filename?: string;
  onSaveAndContinue: (data: PortfolioData) => void;
  onBack: () => void;
}

export const ExtractedResumeEditor: React.FC<Props> = ({
  initialData,
  filename,
  onSaveAndContinue,
  onBack
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'experience' | 'projects' | 'skills' | 'education' | 'links'>('profile');

  // Form State
  const [name, setName] = useState(initialData.name || '');
  const [profession, setProfession] = useState(initialData.profession || '');
  const [summary, setSummary] = useState(initialData.summary || '');
  const [email, setEmail] = useState(initialData.email || '');
  const [phone, setPhone] = useState(initialData.phone || '');
  const [location, setLocation] = useState(initialData.location || '');
  const [profileImage, setProfileImage] = useState(initialData.profileImage || '');
  const [imageFileItems, setImageFileItems] = useState<FileItem[]>(() => {
    if (initialData.profileImage && initialData.profileImage.startsWith('data:image')) {
      return [{
        id: 'existing-profile-img',
        file: new File([], 'Profile_Photo.png', { type: 'image/png' }),
        progress: 100,
        status: 'success',
        previewUrl: initialData.profileImage
      }];
    }
    return [];
  });

  const handleImageAdded = (newFiles: File[]) => {
    if (newFiles.length === 0) return;
    const file = newFiles[0];
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUri = e.target?.result as string;
      setProfileImage(dataUri);
      setImageFileItems([{
        id: `img_${Date.now()}`,
        file,
        progress: 100,
        status: 'success',
        previewUrl: dataUri
      }]);
    };
    reader.readAsDataURL(file);
  };

  const handleImageRemove = () => {
    setProfileImage('');
    setImageFileItems([]);
  };

  // Skills
  const [skills, setSkills] = useState<string[]>(initialData.skills || []);
  const [newSkillInput, setNewSkillInput] = useState('');

  // Experience
  const [experience, setExperience] = useState<WorkExperience[]>(initialData.experience || []);

  // Education
  const [education, setEducation] = useState<Education[]>(initialData.education || []);

  // Projects
  const [projects, setProjects] = useState<Project[]>(initialData.projects || []);

  // Certifications
  const [certifications, setCertifications] = useState<Certification[]>(initialData.certifications || []);

  // Achievements
  const [achievements, setAchievements] = useState<string[]>(initialData.achievements || []);
  const [newAchievementInput, setNewAchievementInput] = useState('');

  // Social Links
  const [github, setGithub] = useState(initialData.socialLinks?.github || '');
  const [linkedin, setLinkedin] = useState(initialData.socialLinks?.linkedin || '');
  const [website, setWebsite] = useState(initialData.socialLinks?.website || '');
  const [twitter, setTwitter] = useState(initialData.socialLinks?.twitter || '');

  // Skill Management
  const handleAddSkill = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newSkillInput.trim()) return;
    const split = newSkillInput.split(',').map(s => s.trim()).filter(Boolean);
    const updated = Array.from(new Set([...skills, ...split]));
    setSkills(updated);
    setNewSkillInput('');
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter(s => s !== skillToRemove));
  };

  // Experience Management
  const handleAddExperience = () => {
    const newExp: WorkExperience = {
      id: `exp-${Date.now()}`,
      role: 'Software Engineer',
      company: 'Tech Corp',
      startDate: '2022',
      endDate: 'Present',
      current: true,
      description: 'Led development of core features and collaborated with cross-functional teams.'
    };
    setExperience([newExp, ...experience]);
  };

  const handleUpdateExperience = (id: string, field: keyof WorkExperience, value: any) => {
    setExperience(experience.map(exp => exp.id === id ? { ...exp, [field]: value } : exp));
  };

  const handleRemoveExperience = (id: string) => {
    setExperience(experience.filter(exp => exp.id !== id));
  };

  // Education Management
  const handleAddEducation = () => {
    const newEdu: Education = {
      id: `edu-${Date.now()}`,
      degree: 'B.S. in Computer Science',
      institution: 'State University',
      endYear: '2022'
    };
    setEducation([...education, newEdu]);
  };

  const handleUpdateEducation = (id: string, field: keyof Education, value: any) => {
    setEducation(education.map(edu => edu.id === id ? { ...edu, [field]: value } : edu));
  };

  const handleRemoveEducation = (id: string) => {
    setEducation(education.filter(edu => edu.id !== id));
  };

  // Project Management
  const handleAddProject = () => {
    const newProj: Project = {
      id: `proj-${Date.now()}`,
      title: 'Full Stack Web Platform',
      description: 'An interactive web application built with modern reactive technologies.',
      technologies: ['React', 'TypeScript', 'Tailwind'],
      featured: true
    };
    setProjects([newProj, ...projects]);
  };

  const handleUpdateProject = (id: string, field: keyof Project, value: any) => {
    setProjects(projects.map(proj => proj.id === id ? { ...proj, [field]: value } : proj));
  };

  const handleRemoveProject = (id: string) => {
    setProjects(projects.filter(proj => proj.id !== id));
  };

  // Certifications Management
  const handleAddCert = () => {
    const newCert: Certification = {
      id: `cert-${Date.now()}`,
      name: 'Certified Cloud Practitioner',
      issuer: 'Cloud Provider',
      date: '2023'
    };
    setCertifications([...certifications, newCert]);
  };

  const handleUpdateCert = (id: string, field: keyof Certification, value: any) => {
    setCertifications(certifications.map(c => c.id === id ? { ...c, [field]: value } : c));
  };

  const handleRemoveCert = (id: string) => {
    setCertifications(certifications.filter(c => c.id !== id));
  };

  const handleAddAchievement = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newAchievementInput.trim()) return;
    setAchievements([...achievements, newAchievementInput.trim()]);
    setNewAchievementInput('');
  };

  const handleRemoveAchievement = (index: number) => {
    setAchievements(achievements.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const compiledData: PortfolioData = {
      slug: initialData.slug || '',
      name: name.trim() || 'My Portfolio',
      profession: profession.trim() || 'Professional',
      summary: summary.trim(),
      email: email.trim(),
      phone: phone.trim(),
      location: location.trim(),
      profileImage: profileImage.trim() || undefined,
      skills,
      technicalSkills: initialData.technicalSkills || skills,
      softSkills: initialData.softSkills || [],
      experience,
      education,
      projects,
      certifications,
      achievements,
      socialLinks: {
        github: github.trim(),
        linkedin: linkedin.trim(),
        website: website.trim(),
        twitter: twitter.trim(),
        email: email.trim()
      },
      selectedTemplate: initialData.selectedTemplate || 'modern',
      publishedAt: initialData.publishedAt || new Date().toISOString()
    };

    onSaveAndContinue(compiledData);
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-8 animate-fade-in">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#292929] pb-6">
        <div>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white transition font-medium mb-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Upload different resume</span>
          </button>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <span>Review & Refine Extracted Data</span>
            <span className="text-xs font-mono font-normal px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Parsed Successfully
            </span>
          </h2>
          {filename && (
            <p className="text-xs text-neutral-400 mt-1">
              Extracted from <span className="text-neutral-200 font-mono">{filename}</span>
            </p>
          )}
        </div>

        <button
          onClick={handleSubmit}
          className="px-6 py-3 rounded-md bg-[#FAFAFA] hover:bg-neutral-200 text-[#0A0A0A] text-xs sm:text-sm font-semibold tracking-wide transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md hover:shadow-white/10 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A] flex items-center justify-center gap-2 shrink-0"
        >
          <span>Choose Template & Preview</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs Bar */}
      <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-none border-b border-[#292929]">
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium whitespace-nowrap transition ${
            activeTab === 'profile'
              ? 'bg-[#FAFAFA] text-[#0A0A0A] font-semibold shadow-sm rounded-md'
              : 'bg-[#141414] text-[#A1A1AA] hover:bg-[#1A1A1A] hover:text-[#FAFAFA] border border-[#292929] rounded-md'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          <span>Profile & Bio</span>
        </button>

        <button
          onClick={() => setActiveTab('skills')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium whitespace-nowrap transition ${
            activeTab === 'skills'
              ? 'bg-[#FAFAFA] text-[#0A0A0A] font-semibold shadow-sm rounded-md'
              : 'bg-[#141414] text-[#A1A1AA] hover:bg-[#1A1A1A] hover:text-[#FAFAFA] border border-[#292929] rounded-md'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Skills ({skills.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('experience')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium whitespace-nowrap transition ${
            activeTab === 'experience'
              ? 'bg-[#FAFAFA] text-[#0A0A0A] font-semibold shadow-sm rounded-md'
              : 'bg-[#141414] text-[#A1A1AA] hover:bg-[#1A1A1A] hover:text-[#FAFAFA] border border-[#292929] rounded-md'
          }`}
        >
          <Briefcase className="w-3.5 h-3.5" />
          <span>Experience ({experience.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('projects')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium whitespace-nowrap transition ${
            activeTab === 'projects'
              ? 'bg-[#FAFAFA] text-[#0A0A0A] font-semibold shadow-sm rounded-md'
              : 'bg-[#141414] text-[#A1A1AA] hover:bg-[#1A1A1A] hover:text-[#FAFAFA] border border-[#292929] rounded-md'
          }`}
        >
          <Code className="w-3.5 h-3.5" />
          <span>Projects ({projects.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('education')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium whitespace-nowrap transition ${
            activeTab === 'education'
              ? 'bg-[#FAFAFA] text-[#0A0A0A] font-semibold shadow-sm rounded-md'
              : 'bg-[#141414] text-[#A1A1AA] hover:bg-[#1A1A1A] hover:text-[#FAFAFA] border border-[#292929] rounded-md'
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5" />
          <span>Education & Certs ({education.length + certifications.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('links')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium whitespace-nowrap transition ${
            activeTab === 'links'
              ? 'bg-[#FAFAFA] text-[#0A0A0A] font-semibold shadow-sm rounded-md'
              : 'bg-[#141414] text-[#A1A1AA] hover:bg-[#1A1A1A] hover:text-[#FAFAFA] border border-[#292929] rounded-md'
          }`}
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>Social & Links</span>
        </button>
      </div>

      {/* Tab Panels */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* TAB 1: Profile & Bio */}
        {activeTab === 'profile' && (
          <div className="relative p-5 sm:p-7 rounded-xl bg-[#141414] border border-[#292929] space-y-6 overflow-hidden shadow-xl">
            <CornerAccents />
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <User className="w-4 h-4 text-neutral-300" />
              <span>Personal & Professional Identity</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">Full Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Mohamed Rafeek"
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.02] border border-[#292929] focus:border-white/40 focus:ring-1 focus:ring-white/20 focus:outline-none text-white text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">Professional Title / Headline *</label>
                <input
                  type="text"
                  value={profession}
                  onChange={e => setProfession(e.target.value)}
                  placeholder="e.g. Senior Full Stack Engineer"
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.02] border border-[#292929] focus:border-white/40 focus:ring-1 focus:ring-white/20 focus:outline-none text-white text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="e.g. contact@domain.com"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.02] border border-[#292929] focus:border-white/40 focus:ring-1 focus:ring-white/20 focus:outline-none text-white text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="e.g. +1 (555) 019-2834"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.02] border border-[#292929] focus:border-white/40 focus:ring-1 focus:ring-white/20 focus:outline-none text-white text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  placeholder="e.g. San Francisco, CA or Remote"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.02] border border-[#292929] focus:border-white/40 focus:ring-1 focus:ring-white/20 focus:outline-none text-white text-sm"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <label className="text-xs font-semibold text-neutral-300">Profile Photo</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-start">
                  <FileUpload
                    files={imageFileItems}
                    onFilesAdded={handleImageAdded}
                    onFileRemove={handleImageRemove}
                    maxFiles={1}
                    maxSizeMB={5}
                    accept="image/*"
                    title="Upload Avatar Image"
                    subtitle="Drag & drop a headshot photo or click to browse"
                    helperText="PNG, JPG, WEBP, or SVG (max. 5MB)"
                    isCompact={true}
                    className="max-w-none"
                  />

                  <div className="p-4 rounded-3xl bg-[#141414] border border-[#292929] space-y-3">
                    <span className="text-xs font-medium text-neutral-400 block font-mono uppercase">
                      Or use image URL / Data URI
                    </span>
                    <div className="flex items-center gap-3">
                      {profileImage && (
                        <div className="w-12 h-12 rounded-2xl overflow-hidden border border-[#292929] shrink-0 bg-[#1A1A1A] shadow-md">
                          <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
                        </div>
                      )}
                      <input
                        type="text"
                        value={profileImage}
                        onChange={e => {
                          setProfileImage(e.target.value);
                          if (!e.target.value) {
                            setImageFileItems([]);
                          }
                        }}
                        placeholder="https://... or data:image/..."
                        className="flex-1 px-4 py-2.5 rounded-xl bg-[#09090b] border border-[#292929] focus:border-white/40 focus:ring-1 focus:ring-white/20 focus:outline-none text-white text-xs sm:text-sm font-mono"
                      />
                    </div>
                    {profileImage && (
                      <button
                        type="button"
                        onClick={handleImageRemove}
                        className="text-[11px] text-red-400 hover:text-red-300 font-medium transition"
                      >
                        Remove profile photo
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-neutral-300">Professional Summary / About</label>
                <textarea
                  rows={4}
                  value={summary}
                  onChange={e => setSummary(e.target.value)}
                  placeholder="Brief synopsis of your experience, technical focus, and career milestones..."
                  className="w-full px-4 py-3 rounded-xl bg-white/[0.02] border border-[#292929] focus:border-white/40 focus:ring-1 focus:ring-white/20 focus:outline-none text-white text-sm leading-relaxed"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Skills */}
        {activeTab === 'skills' && (
          <div className="relative p-5 sm:p-7 rounded-xl bg-[#141414] border border-[#292929] space-y-6 overflow-hidden shadow-xl">
            <CornerAccents />
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-neutral-300" />
                <span>Skills & Competencies ({skills.length})</span>
              </h3>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newSkillInput}
                onChange={e => setNewSkillInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddSkill(); } }}
                placeholder="Type a skill and press Enter or add multiple with commas..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-white/[0.02] border border-[#292929] focus:border-white/40 focus:ring-1 focus:ring-white/20 focus:outline-none text-white text-sm"
              />
              <button
                type="button"
                onClick={() => handleAddSkill()}
                className="px-5 py-2.5 rounded-xl bg-white hover:bg-neutral-200 text-black font-semibold font-medium text-xs flex items-center gap-1.5 transition"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {skills.map((skill, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.05] border border-[#292929] text-neutral-200 group hover:border-red-500/40"
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    className="text-neutral-400 hover:text-red-400 transition"
                  >
                    ✕
                  </button>
                </span>
              ))}
              {skills.length === 0 && (
                <p className="text-xs text-[#71717A] italic">No skills added yet. Add key technologies, languages, or tools above.</p>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: Experience */}
        {activeTab === 'experience' && (
          <div className="relative p-5 sm:p-7 rounded-xl bg-[#141414] border border-[#292929] space-y-6 overflow-hidden shadow-xl">
            <CornerAccents />
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-neutral-300" />
                <span>Work Experience ({experience.length})</span>
              </h3>
              <button
                type="button"
                onClick={handleAddExperience}
                className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-xs font-semibold text-neutral-200 flex items-center gap-1.5 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Position</span>
              </button>
            </div>

            <div className="space-y-6">
              {experience.map((exp, index) => (
                <div key={exp.id} className="p-5 rounded-xl bg-[#0A0A0A] border border-[#292929] space-y-4 relative">
                  <div className="flex items-center justify-between border-b border-[#292929] pb-3">
                    <span className="text-xs font-mono text-neutral-300">Position 0{index + 1}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveExperience(exp.id)}
                      className="text-[#71717A] hover:text-red-400 transition text-xs flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-neutral-400">Role / Job Title</label>
                      <input
                        type="text"
                        value={exp.role}
                        onChange={e => handleUpdateExperience(exp.id, 'role', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0A] border border-[#292929] text-white text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-neutral-400">Company / Organization</label>
                      <input
                        type="text"
                        value={exp.company}
                        onChange={e => handleUpdateExperience(exp.id, 'company', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0A] border border-[#292929] text-white text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-neutral-400">Start Date</label>
                      <input
                        type="text"
                        value={exp.startDate}
                        onChange={e => handleUpdateExperience(exp.id, 'startDate', e.target.value)}
                        placeholder="e.g. 2021"
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0A] border border-[#292929] text-white text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-neutral-400">End Date</label>
                      <input
                        type="text"
                        value={exp.endDate}
                        onChange={e => handleUpdateExperience(exp.id, 'endDate', e.target.value)}
                        placeholder="e.g. Present"
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0A] border border-[#292929] text-white text-xs"
                      />
                    </div>

                    <div className="sm:col-span-2 space-y-1">
                      <label className="text-[11px] font-semibold text-neutral-400">Description & Accomplishments</label>
                      <textarea
                        rows={2}
                        value={exp.description}
                        onChange={e => handleUpdateExperience(exp.id, 'description', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0A] border border-[#292929] text-white text-xs leading-relaxed"
                      />
                    </div>
                  </div>
                </div>
              ))}

              {experience.length === 0 && (
                <p className="text-xs text-[#71717A] italic text-center py-4">No experience entries recorded. Click "Add Position" to add one.</p>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: Projects */}
        {activeTab === 'projects' && (
          <div className="relative p-5 sm:p-7 rounded-xl bg-[#141414] border border-[#292929] space-y-6 overflow-hidden shadow-xl">
            <CornerAccents />
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Code className="w-4 h-4 text-neutral-300" />
                <span>Featured Projects ({projects.length})</span>
              </h3>
              <button
                type="button"
                onClick={handleAddProject}
                className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-xs font-semibold text-neutral-200 flex items-center gap-1.5 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Project</span>
              </button>
            </div>

            <div className="space-y-6">
              {projects.map((proj, idx) => (
                <div key={proj.id} className="p-5 rounded-xl bg-[#0A0A0A] border border-[#292929] space-y-4">
                  <div className="flex items-center justify-between border-b border-[#292929] pb-3">
                    <span className="text-xs font-mono text-neutral-300">Project 0{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveProject(proj.id)}
                      className="text-[#71717A] hover:text-red-400 transition text-xs flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-neutral-400">Project Name</label>
                      <input
                        type="text"
                        value={proj.title}
                        onChange={e => handleUpdateProject(proj.id, 'title', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0A] border border-[#292929] text-white text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-neutral-400">Demo / Repository Link</label>
                      <input
                        type="url"
                        value={proj.link || ''}
                        onChange={e => handleUpdateProject(proj.id, 'link', e.target.value)}
                        placeholder="https://example.com"
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0A] border border-[#292929] text-white text-xs"
                      />
                    </div>

                    <div className="sm:col-span-2 space-y-1">
                      <label className="text-[11px] font-semibold text-neutral-400">Project Description</label>
                      <textarea
                        rows={2}
                        value={proj.description}
                        onChange={e => handleUpdateProject(proj.id, 'description', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0A] border border-[#292929] text-white text-xs leading-relaxed"
                      />
                    </div>

                    <div className="sm:col-span-2 space-y-1">
                      <label className="text-[11px] font-semibold text-neutral-400">Technologies (comma-separated)</label>
                      <input
                        type="text"
                        value={proj.technologies?.join(', ') || ''}
                        onChange={e => handleUpdateProject(proj.id, 'technologies', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                        placeholder="React, TypeScript, Node.js"
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0A] border border-[#292929] text-white text-xs"
                      />
                    </div>
                  </div>
                </div>
              ))}

              {projects.length === 0 && (
                <p className="text-xs text-[#71717A] italic text-center py-4">No projects listed. Click "Add Project" to add your highlights.</p>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: Education & Certifications */}
        {activeTab === 'education' && (
          <div className="relative p-5 sm:p-7 rounded-xl bg-[#141414] border border-[#292929] space-y-8 overflow-hidden shadow-xl">
            <CornerAccents />
            {/* Education */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-neutral-300" />
                  <span>Academic Background</span>
                </h3>
                <button
                  type="button"
                  onClick={handleAddEducation}
                  className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-xs font-semibold text-neutral-200 flex items-center gap-1.5 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Degree</span>
                </button>
              </div>

              <div className="space-y-3">
                {education.map(edu => (
                  <div key={edu.id} className="p-4 rounded-xl bg-[#0A0A0A] border border-[#292929] flex items-center justify-between gap-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
                      <input
                        type="text"
                        value={edu.degree}
                        onChange={e => handleUpdateEducation(edu.id, 'degree', e.target.value)}
                        placeholder="Degree / Certificate"
                        className="px-3 py-2 rounded-lg bg-[#0A0A0A] border border-[#292929] text-white text-xs"
                      />
                      <input
                        type="text"
                        value={edu.institution}
                        onChange={e => handleUpdateEducation(edu.id, 'institution', e.target.value)}
                        placeholder="University / Institute"
                        className="px-3 py-2 rounded-lg bg-[#0A0A0A] border border-[#292929] text-white text-xs"
                      />
                      <input
                        type="text"
                        value={edu.endYear}
                        onChange={e => handleUpdateEducation(edu.id, 'endYear', e.target.value)}
                        placeholder="Year"
                        className="px-3 py-2 rounded-lg bg-[#0A0A0A] border border-[#292929] text-white text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveEducation(edu.id)}
                      className="text-[#71717A] hover:text-red-400 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Certifications */}
            <div className="space-y-4 pt-4 border-t border-[#292929]">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-neutral-300" />
                  <span>Certifications & Accreditations</span>
                </h3>
                <button
                  type="button"
                  onClick={handleAddCert}
                  className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-xs font-semibold text-neutral-200 flex items-center gap-1.5 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Certification</span>
                </button>
              </div>

              <div className="space-y-3">
                {certifications.map(c => (
                  <div key={c.id} className="p-4 rounded-xl bg-[#0A0A0A] border border-[#292929] flex items-center justify-between gap-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
                      <input
                        type="text"
                        value={c.name}
                        onChange={e => handleUpdateCert(c.id, 'name', e.target.value)}
                        placeholder="Certification Title"
                        className="px-3 py-2 rounded-lg bg-[#0A0A0A] border border-[#292929] text-white text-xs"
                      />
                      <input
                        type="text"
                        value={c.issuer}
                        onChange={e => handleUpdateCert(c.id, 'issuer', e.target.value)}
                        placeholder="Issuer (e.g. AWS, Google)"
                        className="px-3 py-2 rounded-lg bg-[#0A0A0A] border border-[#292929] text-white text-xs"
                      />
                      <input
                        type="text"
                        value={c.date || ''}
                        onChange={e => handleUpdateCert(c.id, 'date', e.target.value)}
                        placeholder="Year"
                        className="px-3 py-2 rounded-lg bg-[#0A0A0A] border border-[#292929] text-white text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveCert(c.id)}
                      className="text-[#71717A] hover:text-red-400 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Achievements & Honors */}
            <div className="space-y-4 pt-4 border-t border-[#292929]">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Key Achievements & Honors ({achievements.length})</span>
                </h3>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newAchievementInput}
                  onChange={e => setNewAchievementInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddAchievement(); } }}
                  placeholder="e.g. Winner of National Cloud Hackathon 2023 or Published IEEE Paper"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-white/[0.02] border border-[#292929] focus:border-white/40 focus:ring-1 focus:ring-white/20 focus:outline-none text-white text-xs"
                />
                <button
                  type="button"
                  onClick={() => handleAddAchievement()}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs flex items-center gap-1.5 transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add</span>
                </button>
              </div>

              <div className="space-y-2">
                {achievements.map((ach, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-[#0A0A0A] border border-[#292929] flex items-center justify-between gap-3 text-xs text-neutral-200">
                    <span className="flex-1 leading-relaxed">{ach}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveAchievement(idx)}
                      className="text-[#71717A] hover:text-red-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: Social Links */}
        {activeTab === 'links' && (
          <div className="relative p-5 sm:p-7 rounded-xl bg-[#141414] border border-[#292929] space-y-6 overflow-hidden shadow-xl">
            <CornerAccents />
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Share2 className="w-4 h-4 text-neutral-300" />
              <span>Social & Online Presence</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">GitHub Profile URL</label>
                <input
                  type="url"
                  value={github}
                  onChange={e => setGithub(e.target.value)}
                  placeholder="https://github.com/username"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.02] border border-[#292929] focus:border-white/40 focus:ring-1 focus:ring-white/20 focus:outline-none text-white text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">LinkedIn Profile URL</label>
                <input
                  type="url"
                  value={linkedin}
                  onChange={e => setLinkedin(e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.02] border border-[#292929] focus:border-white/40 focus:ring-1 focus:ring-white/20 focus:outline-none text-white text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">Personal Website / Blog</label>
                <input
                  type="url"
                  value={website}
                  onChange={e => setWebsite(e.target.value)}
                  placeholder="https://mywebsite.com"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.02] border border-[#292929] focus:border-white/40 focus:ring-1 focus:ring-white/20 focus:outline-none text-white text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">Twitter / X URL</label>
                <input
                  type="url"
                  value={twitter}
                  onChange={e => setTwitter(e.target.value)}
                  placeholder="https://x.com/username"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.02] border border-[#292929] focus:border-white/40 focus:ring-1 focus:ring-white/20 focus:outline-none text-white text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {/* Bottom Action Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-[#292929]">
          <button
            type="button"
            onClick={onBack}
            className="px-5 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-xs font-semibold text-neutral-300 transition"
          >
            Back
          </button>

          <button
            type="submit"
            className="px-6 py-3 rounded-md bg-[#FAFAFA] hover:bg-neutral-200 text-[#0A0A0A] text-xs sm:text-sm font-semibold tracking-wide transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md hover:shadow-white/10 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A] flex items-center gap-2"
          >
            <span>Proceed to Template Selection</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
