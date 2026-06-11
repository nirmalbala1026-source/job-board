import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './JobDetail.css';

interface Job {
  _id: string;
  title: string;
  description: string;
  requirements: string;
  salary: {
    min: number;
    max: number;
  };
  location: string;
  type: string;
  experienceLevel: string;
  postedBy: {
    name: string;
    company?: string;
  };
  datePosted: string;
  closingDate: string;
  status: string;
}

const JobDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { state } = useAuth();
  const navigate = useNavigate();
  
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [resume, setResume] = useState<File | null>(null);
  const [applicationSuccess, setApplicationSuccess] = useState(false);
  const [applicationError, setApplicationError] = useState<string | null>(null);

  useEffect(() => {
    fetchJob();
  }, [id]);

  const fetchJob = async () => {
    try {
      const response = await fetch(`/api/jobs/${id}`);
      if (response.ok) {
        const data = await response.json();
        setJob(data);
      } else {
        setError('Job not found');
      }
    } catch (err) {
      setError('Error fetching job details');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!state.isAuthenticated) {
      navigate('/login');
      return;
    }
    
    if (state.user?.role !== 'candidate') {
      setApplicationError('Only candidates can apply for jobs');
      return;
    }

    if (!id) {
      setApplicationError('Job ID is missing');
      return;
    }

    if (!resume) {
      setApplicationError('Please upload your resume');
      return;
    }

    try {
      // Create form data for file upload
      const formData = new FormData();
      formData.append('job', id);
      formData.append('resume', resume);
      formData.append('coverLetter', coverLetter);

      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: {
          'x-auth-token': state.token || '',
        },
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setApplicationSuccess(true);
        setApplicationError(null);
        // Reset form
        setCoverLetter('');
        setResume(null);
      } else {
        setApplicationError(data.msg || 'Error submitting application');
      }
    } catch (err) {
      setApplicationError('Error submitting application');
      console.error(err);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setResume(e.target.files[0]);
    }
  };

  if (loading) return <div className="job-detail">Loading job details...</div>;
  if (error) return <div className="job-detail">Error: {error}</div>;
  if (!job) return <div className="job-detail">Job not found</div>;

  return (
    <div className="job-detail">
      <div className="container">
        <div className="job-header">
          <div className="job-title-section">
            <h1>{job.title}</h1>
            <p className="company">{job.postedBy.company || job.postedBy.name}</p>
          </div>
          <div className="job-meta">
            <span className="job-type">{job.type}</span>
            <span className="experience-level">{job.experienceLevel} Level</span>
          </div>
        </div>

        <div className="job-content">
          <div className="job-main">
            <div className="job-info">
              <h2>Job Information</h2>
              <div className="info-grid">
                <div className="info-item">
                  <strong>Location:</strong> {job.location}
                </div>
                <div className="info-item">
                  <strong>Salary:</strong> 
                  {job.salary.min && job.salary.max ? 
                    `$${job.salary.min.toLocaleString()} - $${job.salary.max.toLocaleString()} per year` : 
                    'Not specified'}
                </div>
                <div className="info-item">
                  <strong>Experience Level:</strong> {job.experienceLevel}
                </div>
                <div className="info-item">
                  <strong>Job Type:</strong> {job.type}
                </div>
                <div className="info-item">
                  <strong>Posted:</strong> {new Date(job.datePosted).toLocaleDateString()}
                </div>
                <div className="info-item">
                  <strong>Closing Date:</strong> {new Date(job.closingDate).toLocaleDateString()}
                </div>
              </div>
            </div>

            <div className="job-description">
              <h2>Job Description</h2>
              <p>{job.description}</p>
            </div>

            <div className="job-requirements">
              <h2>Requirements</h2>
              <p>{job.requirements}</p>
            </div>
          </div>

          <div className="job-sidebar">
            <div className="job-poster">
              <h3>About the Employer</h3>
              <p><strong>{job.postedBy.name}</strong></p>
              {job.postedBy.company && <p>{job.postedBy.company}</p>}
            </div>

            {state.isAuthenticated && state.user?.role === 'candidate' && (
              <div className="apply-section">
                <h3>Apply for this Job</h3>
                
                {applicationSuccess ? (
                  <div className="success-message">
                    Application submitted successfully! You will be notified about the status.
                  </div>
                ) : (
                  <form onSubmit={handleApply} className="application-form">
                    <div className="form-group">
                      <label htmlFor="coverLetter">Cover Letter</label>
                      <textarea
                        id="coverLetter"
                        value={coverLetter}
                        onChange={(e) => setCoverLetter(e.target.value)}
                        placeholder="Tell the employer why you're a good fit for this position..."
                        rows={5}
                      />
                    </div>
                    
                    <div className="form-group">
                      <label htmlFor="resume">Upload Resume</label>
                      <input
                        type="file"
                        id="resume"
                        accept=".pdf,.doc,.docx"
                        onChange={handleFileChange}
                      />
                      {resume && <p className="file-name">Selected: {resume.name}</p>}
                    </div>
                    
                    {applicationError && (
                      <div className="error-message">{applicationError}</div>
                    )}
                    
                    <button type="submit" className="btn btn-primary" disabled={!resume}>
                      Submit Application
                    </button>
                  </form>
                )}
              </div>
            )}

            {!state.isAuthenticated && (
              <div className="login-prompt">
                <p>Please <Link to="/login">log in</Link> as a candidate to apply for this job.</p>
              </div>
            )}

            {state.isAuthenticated && state.user?.role !== 'candidate' && (
              <div className="role-message">
                <p>Only candidates can apply for jobs.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetail;