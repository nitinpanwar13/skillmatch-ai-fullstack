
import {
  Link,
  Navigate,
  Route,
  Routes,
  useNavigate,
  useParams,
} from "react-router-dom";

import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  Search,
  UserRound,
  FileText,
  LayoutDashboard,
  Bot,
  LogOut,
  MapPin,
  Clock,
  ShieldCheck,
  Sparkles,
  Plus,
  Trash2,
  Pencil,
  Send,
  GraduationCap,
  Menu,
  X,
  Building2,
} from "lucide-react";

import toast, { Toaster } from "react-hot-toast";
import { api } from "./lib/api";

function ProtectedRoute({ user, children, admin = false }) {
  if (!user) return <Navigate to="/login" replace />;

  if (admin && user.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
}

function Nav({ user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <nav className="nav">
        <Link to="/" className="brand">
          <span className="brand-icon">
            <BriefcaseBusiness size={21} />
          </span>
          SkillMatch <span>AI</span>
        </Link>

        <button
          className="mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <div className={`navlinks ${menuOpen ? "open" : ""}`}>
          <Link to="/jobs" onClick={() => setMenuOpen(false)}>Find Jobs</Link>

          {user && (
            <>
              <Link to="/applications" onClick={() => setMenuOpen(false)}>
                Applications
              </Link>
              <Link to="/profile" onClick={() => setMenuOpen(false)}>
                My Profile
              </Link>
              <Link to="/matches" onClick={() => setMenuOpen(false)}>
                AI Matches
              </Link>
              <Link to="/assistant" onClick={() => setMenuOpen(false)}>
                AI Assistant
              </Link>
            </>
          )}

          {user?.role === "admin" && (
            <Link to="/admin" onClick={() => setMenuOpen(false)}>
              Admin
            </Link>
          )}

          {user ? (
            <button className="nav-logout" onClick={onLogout}>
              <LogOut size={16} /> Logout
            </button>
          ) : (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)}>Login</Link>
              <Link className="nav-register" to="/register" onClick={() => setMenuOpen(false)}>
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

function Home({ user }) {
  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <div className="eyebrow">
            <Sparkles size={15} /> AI-POWERED CAREER PLATFORM
          </div>

          <h1>
            Your skills deserve
            <span> the right opportunity.</span>
          </h1>

          <p>
            Discover opportunities, understand your skill gaps and build
            your career with intelligent job matching.
          </p>

          <div className="hero-actions">
            <Link className="btn btn-primary" to="/jobs">
              Explore Jobs <Search size={17} />
            </Link>

            <Link className="btn btn-outline" to={user ? "/matches" : "/register"}>
              {user ? "View AI Matches" : "Create Free Account"}
            </Link>
          </div>

          <div className="hero-points">
            <span><ShieldCheck size={16} /> Smart job discovery</span>
            <span><Sparkles size={16} /> AI career guidance</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-card visual-main">
            <div className="visual-top">
              <span className="visual-dot" />
              <span>SkillMatch Intelligence</span>
              <Sparkles size={18} />
            </div>

            <div className="visual-avatar"><UserRound size={30} /></div>
            <h3>Your next opportunity starts here.</h3>
            <p>Build your profile and discover relevant jobs.</p>

            <div className="visual-progress">
              <span>Career profile</span>
              <strong>Personalized</strong>
            </div>

            <div className="progress-track">
              <span />
            </div>

            <div className="visual-tags">
              <span>Skills</span>
              <span>Experience</span>
              <span>AI Match</span>
            </div>
          </div>

          <div className="floating-card floating-one">
            <Sparkles size={18} />
            <div><strong>AI Powered</strong><small>Career insights</small></div>
          </div>

          <div className="floating-card floating-two">
            <BriefcaseBusiness size={18} />
            <div><strong>Find your fit</strong><small>Explore opportunities</small></div>
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="section-heading">
          <span className="eyebrow">ONE PLATFORM, MORE POSSIBILITIES</span>
          <h2>Make your next career move smarter.</h2>
          <p>Everything you need to find, understand and pursue opportunities.</p>
        </div>

        <div className="feature-grid">
          <Feature icon={<Search />} title="Discover Jobs" description="Search opportunities by role, skills, location and work mode." />
          <Feature icon={<Sparkles />} title="AI Job Matching" description="Understand how your skills compare with job requirements." />
          <Feature icon={<Bot />} title="Career Assistant" description="Get guidance for resumes, interviews and career planning." />
          <Feature icon={<FileText />} title="Track Applications" description="Keep your applications and their statuses organized." />
        </div>
      </section>

      <section className="cta-section">
        <div>
          <span className="eyebrow">YOUR CAREER JOURNEY STARTS HERE</span>
          <h2>Ready to find your next opportunity?</h2>
          <p>Create your profile and let SkillMatch AI help you move forward.</p>
        </div>
        <Link to={user ? "/profile" : "/register"} className="btn btn-primary">
          {user ? "Complete Profile" : "Get Started"} <Sparkles size={17} />
        </Link>
      </section>
    </>
  );
}

function Feature({ icon, title, description }) {
  return (
    <article className="feature-card">
      <div className="feature-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>
    </article>
  );
}

function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [q, setQ] = useState("");
  const [location, setLocation] = useState("");
  const [jobType, setJobType] = useState("");
  const [workMode, setWorkMode] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    const params = new URLSearchParams({
      page: String(page),
      limit: "12",
    });

    if (q.trim()) params.set("q", q.trim());
    if (location.trim()) params.set("location", location.trim());
    if (jobType) params.set("jobType", jobType);
    if (workMode) params.set("workMode", workMode);

    api(`/jobs?${params}`)
      .then((data) => {
        if (!active) return;
        setJobs(Array.isArray(data.jobs) ? data.jobs : []);
        setPagination(data.pagination || {});
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [q, location, jobType, workMode, page]);

  return (
    <main className="page-container">
      <div className="page-heading">
        <div>
          <span className="eyebrow">CAREER OPPORTUNITIES</span>
          <h1>Find your next job</h1>
          <p>Explore opportunities that match your interests and skills.</p>
        </div>
        <div className="result-count">
          <BriefcaseBusiness size={18} />
          {pagination.total ?? jobs.length} opportunities
        </div>
      </div>

      <div className="filter-panel">
        <label className="search-field">
          <Search size={19} />
          <input
            placeholder="Search job title, company or skills"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
        </label>

        <label className="search-field">
          <MapPin size={19} />
          <input
            placeholder="Location"
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setPage(1);
            }}
          />
        </label>

        <select value={jobType} onChange={(e) => {
          setJobType(e.target.value);
          setPage(1);
        }}>
          <option value="">All job types</option>
          <option>Full-time</option>
          <option>Part-time</option>
          <option>Internship</option>
          <option>Contract</option>
        </select>

        <select value={workMode} onChange={(e) => {
          setWorkMode(e.target.value);
          setPage(1);
        }}>
          <option value="">All work modes</option>
          <option>On-site</option>
          <option>Remote</option>
          <option>Hybrid</option>
        </select>
      </div>

      {loading ? (
        <div className="empty-state">Loading opportunities...</div>
      ) : error ? (
        <div className="empty-state error-text">{error}</div>
      ) : jobs.length === 0 ? (
        <div className="empty-state">
          <BriefcaseBusiness size={34} />
          <h3>No jobs found</h3>
          <p>Try changing your search or filters.</p>
        </div>
      ) : (
        <>
          <div className="jobs-grid">
            {jobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="pagination">
              <button
                className="btn btn-outline"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </button>
              <span>Page {page} of {pagination.totalPages}</span>
              <button
                className="btn btn-outline"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}

function JobCard({ job }) {
  return (
    <article className="job-card">
      <div className="job-card-top">
        <div className="company-icon"><Building2 size={23} /></div>
        <span className="job-type">{job.jobType || "Full-time"}</span>
      </div>

      <h3>{job.title}</h3>
      <p className="company-name">{job.company}</p>

      <div className="job-meta">
        <span><MapPin size={15} /> {job.location}</span>
        <span><Clock size={15} /> {job.workMode || "On-site"}</span>
      </div>

      <p className="job-description">
        {job.description || "Explore this opportunity and learn more about the role."}
      </p>

      <div className="chips">
        {(job.skills || []).slice(0, 5).map((skill) => (
          <span className="chip" key={skill}>{skill}</span>
        ))}
      </div>

      <div className="job-card-bottom">
        <strong>{job.salary || "Salary not disclosed"}</strong>
        <Link to={`/jobs/${job._id}`} className="btn btn-small btn-primary">
          View Job
        </Link>
      </div>
    </article>
  );
}

function JobDetails({ user }) {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);

    api(`/jobs/${id}`)
      .then((data) => {
        if (active) setJob(data.job);
      })
      .catch((error) => {
        if (active) setMessage(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const apply = async () => {
    if (!user) {
      toast.error("Please login before applying.");
      return;
    }

    setApplying(true);

    try {
      await api("/applications", {
        method: "POST",
        body: JSON.stringify({ jobId: job._id }),
      });

      setMessage("Your application has been submitted.");
      toast.success("Application submitted!");
    } catch (error) {
      setMessage(error.message);
      toast.error(error.message);
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <div className="empty-state">Loading job...</div>;

  if (!job) {
    return (
      <main className="page-container">
        <div className="empty-state error-text">{message || "Job not found."}</div>
        <Link to="/jobs" className="btn btn-outline">Back to jobs</Link>
      </main>
    );
  }

  return (
    <main className="page-container">
      <Link to="/jobs" className="back-link">← Back to jobs</Link>

      <article className="details-card">
        <div className="details-top">
          <div className="company-icon large"><Building2 size={30} /></div>
          <span className="job-type">{job.jobType}</span>
        </div>

        <h1>{job.title}</h1>
        <h3 className="company-name">{job.company}</h3>

        <div className="job-meta details-meta">
          <span><MapPin size={16} /> {job.location}</span>
          <span><Clock size={16} /> {job.workMode}</span>
          <span>{job.experience || "Experience not specified"}</span>
        </div>

        <div className="details-info-grid">
          <div><small>Salary</small><strong>{job.salary || "Not disclosed"}</strong></div>
          <div><small>Job type</small><strong>{job.jobType || "Full-time"}</strong></div>
          <div><small>Experience</small><strong>{job.experience || "Not specified"}</strong></div>
        </div>

        <h2>Job description</h2>
        <p className="long-description">{job.description || "No description available."}</p>

        <h2>Required skills</h2>
        <div className="chips">
          {(job.skills || []).map((skill) => (
            <span className="chip" key={skill}>{skill}</span>
          ))}
        </div>

        <button
          className="btn btn-primary"
          onClick={apply}
          disabled={applying}
        >
          {applying ? "Submitting..." : "Apply for this job"}
        </button>

        {message && <p className="notice-text">{message}</p>}
      </article>
    </main>
  );
}

function Login({ onLogin }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify(form),
      });

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      onLogin(data.user);
      toast.success("Welcome back!");
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to continue your career journey.">
      <form className="form-stack" onSubmit={submit}>
        <FormInput label="Email address" type="email" value={form.email}
          onChange={(value) => setForm({ ...form, email: value })}
          placeholder="you@example.com" />
        <FormInput label="Password" type="password" value={form.password}
          onChange={(value) => setForm({ ...form, password: value })}
          placeholder="Enter your password" />

        {error && <p className="error-text">{error}</p>}

        <button className="btn btn-primary btn-full" disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </button>

        <p className="auth-switch">
          New to SkillMatch AI? <Link to="/register">Create an account</Link>
        </p>
      </form>
    </AuthLayout>
  );
}

function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      await api("/auth/register", {
        method: "POST",
        body: JSON.stringify(form),
      });

      toast.success("Account created successfully.");
      setMessage("Your account is ready. You can now sign in.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Start discovering opportunities that fit your skills.">
      <form className="form-stack" onSubmit={submit}>
        <FormInput label="Full name" value={form.name}
          onChange={(value) => setForm({ ...form, name: value })}
          placeholder="Your full name" />
        <FormInput label="Email address" type="email" value={form.email}
          onChange={(value) => setForm({ ...form, email: value })}
          placeholder="you@example.com" />
        <FormInput label="Password" type="password" value={form.password}
          onChange={(value) => setForm({ ...form, password: value })}
          placeholder="At least 8 characters" />

        {error && <p className="error-text">{error}</p>}
        {message && <p className="notice-text">{message}</p>}

        <button className="btn btn-primary btn-full" disabled={loading}>
          {loading ? "Creating account..." : "Create account"}
        </button>

        {message && (
          <button type="button" className="btn btn-outline btn-full" onClick={() => navigate("/login")}>
            Go to login
          </button>
        )}

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </AuthLayout>
  );
}

function AuthLayout({ title, subtitle, children }) {
  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-logo"><BriefcaseBusiness size={23} /></div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
        {children}
      </section>
    </main>
  );
}

function FormInput({ label, value, onChange, type = "text", placeholder }) {
  return (
    <label className="form-field">
      <span>{label}</span>
      <input
        className="input"
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        required
      />
    </label>
  );
}

function Profile() {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    headline: "",
    phone: "",
    location: "",
    skills: "",
    education: "",
    experience: "",
    resume: { name: "", url: "" },
  });

  const [resumeFile, setResumeFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api("/profile")
      .then(({ profile: data }) => {
        setProfile({
          name: data?.name || "",
          email: data?.email || "",
          headline: data?.headline || "",
          phone: data?.phone || "",
          location: data?.location || "",
          skills: Array.isArray(data?.skills) ? data.skills.join(", ") : "",
          education: data?.education || "",
          experience: data?.experience || "",
          resume: data?.resume || { name: "", url: "" },
        });
      })
      .catch((error) => setMessage(error.message))
      .finally(() => setLoading(false));
  }, []);

  const update = (key, value) => {
    setProfile((current) => ({ ...current, [key]: value }));
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const data = await api("/profile", {
        method: "PUT",
        body: JSON.stringify(profile),
      });

      const saved = data.profile;

      setProfile((current) => ({
        ...current,
        ...saved,
        skills: Array.isArray(saved.skills) ? saved.skills.join(", ") : current.skills,
      }));

      toast.success("Profile saved.");
      setMessage("Your career profile has been updated.");
    } catch (error) {
      setMessage(error.message);
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  const uploadResume = async () => {
    if (!resumeFile) {
      toast.error("Please select a PDF resume.");
      return;
    }

    if (resumeFile.type !== "application/pdf") {
      toast.error("Only PDF files are accepted.");
      return;
    }

    if (resumeFile.size > 5 * 1024 * 1024) {
      toast.error("Resume must be 5 MB or smaller.");
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("resume", resumeFile);

      const data = await api("/profile/resume", {
        method: "POST",
        body: formData,
      });

      update("resume", data.profile.resume);
      setResumeFile(null);
      toast.success("Resume uploaded.");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setUploading(false);
    }
  };

  const openResume = async () => {
    // Open a blank tab immediately so the browser does not block the new tab
    // while the authenticated API request is running.
    const resumeWindow = window.open("about:blank", "_blank");

    if (!resumeWindow) {
      toast.error("Please allow pop-ups to view your resume.");
      return;
    }

    try {
      const data = await api("/profile/resume/access");

      if (!data?.url) {
        throw new Error("Resume link could not be generated.");
      }

      resumeWindow.location.href = data.url;
    } catch (error) {
      resumeWindow.close();
      toast.error(error.message || "Unable to open resume.");
    }
  };

  if (loading) return <div className="empty-state">Loading profile...</div>;

  return (
    <main className="page-container narrow-container">
      <div className="page-heading">
        <div>
          <span className="eyebrow">YOUR CAREER IDENTITY</span>
          <h1>Career profile</h1>
          <p>Keep your information updated to improve job matching.</p>
        </div>
        <div className="profile-avatar"><UserRound size={30} /></div>
      </div>

      <form className="panel form-stack" onSubmit={save}>
        <h2>Personal information</h2>

        <FormInput label="Full name" value={profile.name} onChange={(v) => update("name", v)} />
        <FormInput label="Email address" value={profile.email} onChange={() => {}} type="email" />
        <FormInput label="Professional headline" value={profile.headline} onChange={(v) => update("headline", v)} placeholder="e.g. Aspiring Full Stack Developer" />
        <FormInput label="Phone number" value={profile.phone} onChange={(v) => update("phone", v)} placeholder="Your contact number" />
        <FormInput label="Location" value={profile.location} onChange={(v) => update("location", v)} placeholder="City, country" />
        <FormInput label="Skills (comma separated)" value={profile.skills} onChange={(v) => update("skills", v)} placeholder="React, JavaScript, Node.js" />
        <FormInput label="Education" value={profile.education} onChange={(v) => update("education", v)} placeholder="Degree, college or qualification" />
        <FormInput label="Experience" value={profile.experience} onChange={(v) => update("experience", v)} placeholder="Fresher, internship or experience" />

        {message && <p className="notice-text">{message}</p>}

        <button className="btn btn-primary" disabled={saving}>
          {saving ? "Saving..." : "Save profile"}
        </button>
      </form>

      <section className="panel resume-panel">
        <h2><FileText size={21} /> Resume</h2>
        <p>Upload your latest resume as a PDF (maximum 5 MB).</p>

        <input
          type="file"
          accept=".pdf,application/pdf"
          onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
        />

        {resumeFile && <p className="muted">{resumeFile.name}</p>}

        <button className="btn btn-primary" onClick={uploadResume} disabled={uploading}>
          {uploading ? "Uploading..." : "Upload resume"}
        </button>

        {profile.resume?.publicId && (
          <button
            type="button"
            className="btn btn-outline"
            onClick={openResume}
          >
            <FileText size={16} />
            View current resume: {profile.resume.name || "Open PDF"}
          </button>
        )}
      </section>
    </main>
  );
}

function Applications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/applications")
      .then((data) => setItems(data.applications || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="page-container">
      <div className="page-heading">
        <div>
          <span className="eyebrow">YOUR JOB SEARCH</span>
          <h1>My applications</h1>
          <p>Track the opportunities you have applied for.</p>
        </div>
      </div>

      {loading ? (
        <div className="empty-state">Loading applications...</div>
      ) : error ? (
        <div className="empty-state error-text">{error}</div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <FileText size={36} />
          <h3>No applications yet</h3>
          <p>Explore jobs and submit your first application.</p>
          <Link to="/jobs" className="btn btn-primary">Explore jobs</Link>
        </div>
      ) : (
        <div className="jobs-grid">
          {items.map((item) => (
            <article className="job-card" key={item._id}>
              <h3>{item.job?.title || "Job unavailable"}</h3>
              <p className="company-name">{item.job?.company || "—"}</p>
              <div className="job-meta">
                <span><MapPin size={15} /> {item.job?.location || "—"}</span>
              </div>
              <span className={`status-pill status-${(item.status || "Applied").toLowerCase()}`}>
                {item.status}
              </span>
              <p className="muted">Applied on {new Date(item.createdAt).toLocaleDateString()}</p>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

function Matches() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/ai/match")
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="page-container">
      <div className="page-heading">
        <div>
          <span className="eyebrow"><Sparkles size={14} /> AI CAREER INTELLIGENCE</span>
          <h1>Your AI job matches</h1>
          <p>Compare your profile skills with active job requirements.</p>
        </div>
      </div>

      {loading ? (
        <div className="empty-state">Analyzing your skills...</div>
      ) : error ? (
        <div className="empty-state error-text">{error}</div>
      ) : (
        <>
          {data?.aiAdvice && (
            <section className="ai-advice panel">
              <h2><Sparkles size={21} /> AI skill improvement plan</h2>
              <p>{data.aiAdvice}</p>
            </section>
          )}

          {data?.matches?.length ? (
            <div className="jobs-grid">
              {data.matches.map((match) => (
                <article className="job-card" key={match.job._id}>
                  <div className="match-score">{match.score}% match</div>
                  <h3>{match.job.title}</h3>
                  <p className="company-name">{match.job.company}</p>

                  <p className="muted">Matched skills</p>
                  <div className="chips">
                    {match.matchedSkills.map((skill) => (
                      <span className="chip" key={skill}>{skill}</span>
                    ))}
                    {!match.matchedSkills.length && <span className="muted">No direct matches yet</span>}
                  </div>

                  <p className="muted">Skills to develop</p>
                  <div className="chips">
                    {match.missingSkills.map((skill) => (
                      <span className="chip chip-warning" key={skill}>{skill}</span>
                    ))}
                    {!match.missingSkills.length && <span className="muted">No skill gaps identified</span>}
                  </div>

                  <Link to={`/jobs/${match.job._id}`} className="btn btn-primary btn-full">
                    View job
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">No matching jobs available right now.</div>
          )}
        </>
      )}
    </main>
  );
}

function Assistant() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! I'm your SkillMatch AI career assistant. Ask me about resumes, interviews, skills or career planning.",
    },
  ]);

  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  const send = async (e) => {
    e.preventDefault();

    const message = input.trim();
    if (!message || sending) return;

    setMessages((current) => [...current, { role: "user", text: message }]);
    setInput("");
    setSending(true);

    try {
      const data = await api("/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message }),
      });

      setMessages((current) => [
        ...current,
        { role: "assistant", text: data.reply },
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        { role: "assistant", text: error.message },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="page-container assistant-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow"><Bot size={15} /> GEMINI CAREER ASSISTANT</span>
          <h1>Ask SkillMatch AI</h1>
          <p>Your personal assistant for career and job search guidance.</p>
        </div>
      </div>

      <section className="chat-panel">
        <div className="chat-header">
          <div className="chat-avatar"><Bot size={23} /></div>
          <div><strong>SkillMatch AI</strong><small>Career assistant</small></div>
          <span className="online-dot">Online</span>
        </div>

        <div className="chat-messages">
          {messages.map((message, index) => (
            <div className={`chat-message ${message.role}`} key={index}>
              {message.text}
            </div>
          ))}
          {sending && <div className="chat-message assistant">Thinking...</div>}
        </div>

        <form className="chat-input" onSubmit={send}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your career..."
            maxLength={3000}
          />
          <button className="btn btn-primary" disabled={sending || !input.trim()}>
            <Send size={17} /> Send
          </button>
        </form>
      </section>
    </main>
  );
}

function Admin() {
  const [jobs, setJobs] = useState([]);
  const [users, setUsers] = useState([]);
  const [applications, setApplications] = useState([]);
  const [tab, setTab] = useState("jobs");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const emptyJob = {
    title: "",
    company: "",
    location: "",
    description: "",
    skills: "",
    salary: "",
    jobType: "Full-time",
    experience: "",
    workMode: "On-site",
  };

  const [form, setForm] = useState(emptyJob);

  const loadData = async () => {
    setLoading(true);

    try {
      const [jobData, userData, applicationData] = await Promise.all([
        api("/jobs?limit=50"),
        api("/admin/users"),
        api("/applications/admin/all"),
      ]);

      setJobs(jobData.jobs || []);
      setUsers(userData.users || []);
      setApplications(applicationData.applications || []);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const submitJob = async (e) => {
    e.preventDefault();

    const payload = {
      ...form,
      skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
    };

    try {
      if (editingId) {
        await api(`/jobs/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast.success("Job updated.");
      } else {
        await api("/jobs", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success("Job created.");
      }

      setForm(emptyJob);
      setEditingId(null);
      loadData();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const editJob = (job) => {
    setEditingId(job._id);
    setForm({
      title: job.title || "",
      company: job.company || "",
      location: job.location || "",
      description: job.description || "",
      skills: (job.skills || []).join(", "),
      salary: job.salary || "",
      jobType: job.jobType || "Full-time",
      experience: job.experience || "",
      workMode: job.workMode || "On-site",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteJob = async (id) => {
    if (!window.confirm("Deactivate this job?")) return;

    try {
      await api(`/jobs/${id}`, { method: "DELETE" });
      toast.success("Job deactivated.");
      loadData();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api(`/applications/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success("Application status updated.");
      loadData();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const updateRole = async (id, role) => {
    try {
      await api(`/admin/users/${id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      toast.success("User role updated.");
      loadData();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const updateActive = async (id, isActive) => {
    try {
      await api(`/admin/users/${id}/active`, {
        method: "PATCH",
        body: JSON.stringify({ isActive }),
      });
      toast.success("User account updated.");
      loadData();
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <main className="page-container">
      <div className="page-heading">
        <div>
          <span className="eyebrow"><ShieldCheck size={15} /> ADMIN CONTROL CENTER</span>
          <h1>Admin dashboard</h1>
          <p>Manage jobs, users and candidate applications.</p>
        </div>
      </div>

      <div className="stats-grid">
        <Stat icon={<BriefcaseBusiness />} label="Active jobs" value={jobs.length} />
        <Stat icon={<UserRound />} label="Users" value={users.length} />
        <Stat icon={<FileText />} label="Applications" value={applications.length} />
      </div>

      <div className="admin-tabs">
        {["jobs", "users", "applications"].map((item) => (
          <button
            key={item}
            className={tab === item ? "active" : ""}
            onClick={() => setTab(item)}
          >
            {item.charAt(0).toUpperCase() + item.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="empty-state">Loading admin data...</div>
      ) : tab === "jobs" ? (
        <div className="admin-layout">
          <form className="panel form-stack" onSubmit={submitJob}>
            <h2>{editingId ? "Edit job" : "Add new job"}</h2>

            {[
              ["title", "Job title"],
              ["company", "Company"],
              ["location", "Location"],
              ["salary", "Salary"],
              ["experience", "Experience"],
              ["skills", "Skills (comma separated)"],
            ].map(([key, label]) => (
              <FormInput
                key={key}
                label={label}
                value={form[key]}
                onChange={(value) => setForm({ ...form, [key]: value })}
              />
            ))}

            <label className="form-field">
              <span>Job type</span>
              <select value={form.jobType} onChange={(e) => setForm({ ...form, jobType: e.target.value })}>
                <option>Full-time</option>
                <option>Part-time</option>
                <option>Internship</option>
                <option>Contract</option>
              </select>
            </label>

            <label className="form-field">
              <span>Work mode</span>
              <select value={form.workMode} onChange={(e) => setForm({ ...form, workMode: e.target.value })}>
                <option>On-site</option>
                <option>Remote</option>
                <option>Hybrid</option>
              </select>
            </label>

            <label className="form-field">
              <span>Description</span>
              <textarea
                rows="4"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </label>

            <button className="btn btn-primary">
              {editingId ? <Pencil size={16} /> : <Plus size={16} />}
              {editingId ? "Update job" : "Create job"}
            </button>

            {editingId && (
              <button type="button" className="btn btn-outline" onClick={() => {
                setEditingId(null);
                setForm(emptyJob);
              }}>
                Cancel editing
              </button>
            )}
          </form>

          <div className="admin-list">
            <h2>Manage jobs</h2>
            {jobs.map((job) => (
              <article className="admin-item" key={job._id}>
                <div>
                  <strong>{job.title}</strong>
                  <p>{job.company} · {job.location}</p>
                </div>
                <div className="admin-actions">
                  <button title="Edit job" onClick={() => editJob(job)}><Pencil size={17} /></button>
                  <button title="Deactivate job" onClick={() => deleteJob(job._id)}><Trash2 size={17} /></button>
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : tab === "users" ? (
        <div className="panel table-wrap">
          <h2>Manage users</h2>
          <table>
            <thead>
              <tr><th>Name</th><th>Email</th><th>Role</th><th>Account</th></tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <select value={user.role} onChange={(e) => updateRole(user._id, e.target.value)}>
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td>
                    <button className="btn btn-small btn-outline" onClick={() => updateActive(user._id, !user.isActive)}>
                      {user.isActive === false ? "Activate" : "Deactivate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="panel table-wrap">
          <h2>Manage applications</h2>
          <table>
            <thead>
              <tr><th>Candidate</th><th>Job</th><th>Company</th><th>Status</th></tr>
            </thead>
            <tbody>
              {applications.map((item) => (
                <tr key={item._id}>
                  <td>{item.user?.name || "Unknown"}</td>
                  <td>{item.job?.title || "Unavailable"}</td>
                  <td>{item.job?.company || "—"}</td>
                  <td>
                    <select value={item.status} onChange={(e) => updateStatus(item._id, e.target.value)}>
                      <option>Applied</option>
                      <option>Shortlisted</option>
                      <option>Rejected</option>
                      <option>Interview</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

function Stat({ icon, label, value }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div><span>{label}</span><strong>{value}</strong></div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    toast.success("Logged out.");
  };

  return (
    <>
      <Toaster position="top-right" />
      <Nav user={user} onLogout={logout} />

      <Routes>
        <Route path="/" element={<Home user={user} />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/jobs/:id" element={<JobDetails user={user} />} />
        <Route path="/login" element={<Login onLogin={setUser} />} />
        <Route path="/register" element={<Register />} />

        <Route path="/profile" element={
          <ProtectedRoute user={user}><Profile /></ProtectedRoute>
        } />

        <Route path="/applications" element={
          <ProtectedRoute user={user}><Applications /></ProtectedRoute>
        } />

        <Route path="/matches" element={
          <ProtectedRoute user={user}><Matches /></ProtectedRoute>
        } />

        <Route path="/assistant" element={
          <ProtectedRoute user={user}><Assistant /></ProtectedRoute>
        } />

        <Route path="/admin" element={
          <ProtectedRoute user={user} admin><Admin /></ProtectedRoute>
        } />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <footer className="footer">
        <Link to="/" className="brand footer-brand">
          SkillMatch <span>AI</span>
        </Link>
        <p>Discover opportunities. Build your future.</p>
        <small>© {new Date().getFullYear()} SkillMatch AI</small>
      </footer>
    </>
  );
}
