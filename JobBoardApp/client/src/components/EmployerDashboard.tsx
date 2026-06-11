import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './EmployerDashboard.css';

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
  datePosted: string;
  closingDate: string;
  status: string;
}

interface Application {
  _id: string;
  applicant: {
    name: string;
    email: string;
  };
  resume: string;
  coverLetter: string;
  status: string;
  appliedAt: string;
}

const EmployerDashboard: React.FC = () => {
  const { state } = useAuth();
  const [activeTab, setActiveTab] = useState<'jobs' | 'applications'>('jobs');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [showJobForm, setShowJobForm] = useState(false);
  
  // Job form state
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [jobRequirements, setJobRequirements] = useState('');
  const [jobSalaryMin, setJobSalaryMin] = useState<number | ''>('');
  const [jobSalaryMax, setJobSalaryMax] = useState<number | ''>('');
  const [jobLocation, setJobLocation] = useState('');
  const [jobType, setJobType] = useState('');
  const [jobExperienceLevel, setJobExperienceLevel] = useState('');
  const [jobClosingDate, setJobClosingDate] = useState('');

  useEffect(() => {
    if (state.isAuthenticated && state.user?.role === 'employer') {
      fetchJobs();
      fetchApplications();
    }
  }, [state]);

  const fetchJobs = async () => {
    try {
      const response = await fetch('/api/jobs/my-jobs', {
        headers: {
          'x-auth-token': state.token || '',
        },
      });
      const data = await response.json();
      setJobs(data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    }
  };

  const fetchApplications = async () => {
    try {
      // For now, fetch all applications for all jobs posted by this employer
      const jobResponse = await fetch('/api/jobs/my-jobs', {
        headers: {
          'x-auth-token': state.token || '',
        },
      });
      const jobData = await jobResponse.json();
      
      if (jobData.length > 0) {
        const allApplications = [];
        for (const job of jobData) {
          const appResponse = await fetch(`/api/applications/job/${job._id}`, {
            headers: {
              'x-auth-token': state.token || '',
            },
          });
          const appData = await appResponse.json();
          allApplications.push(...appData);
        }
        setApplications(allApplications);
      }
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await fetch('/api/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': state.token || '',
        },
        body: JSON.stringify({
          title: jobTitle,
          description: jobDescription,
          requirements: jobRequirements,
          salary: {
            min: jobSalaryMin,
            max: jobSalaryMax,
          },
          location: jobLocation,
          type: jobType,
          experienceLevel: jobExperienceLevel,
          closingDate: jobClosingDate,
        }),
      });
      
      if (response.ok) {
        const newJob = await response.json();
        setJobs([...jobs, newJob]);
        setShowJobForm(false);
        // Reset form
        setJobTitle('');
        setJobDescription('');
        setJobRequirements('');
        setJobSalaryMin('');
        setJobSalaryMax('');
        setJobLocation('');
        setJobType('');
        setJobExperienceLevel('');
        setJobClosingDate('');
      }
    } catch (error) {
      console.error('Error creating job:', error);
    }
  };

  const handleUpdateApplicationStatus = async (applicationId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/applications/${applicationId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': state.token || '',
        },
        body: JSON.stringify({ status: newStatus }),
      });
      
      if (response.ok) {
        const updatedApplication = await response.json();
        setApplications(applications.map(app => 
          app._id === applicationId ? updatedApplication : app
        ));
      }
    } catch (error) {
      console.error('Error updating application status:', error);
    }
  };

  if (!state.isAuthenticated) {
    return (
      <div className="employer-dashboard">
        <div className="container">
          <h1>Please log in to access your dashboard</h1>
        </div>
      </div>
    );
  }

  if (state.user?.role !== 'employer') {
    return (
      <div className="employer-dashboard">
        <div className="container">
          <h1>Access denied. Employer account required.</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="employer-dashboard">
      <div className="container">
        <h1>Employer Dashboard</h1>
        
        <div className="dashboard-nav">
          <button 
            className={activeTab === 'jobs' ? 'active' : ''}
            onClick={() => setActiveTab('jobs')}
          >
            My Jobs
          </button>
          <button 
            className={activeTab === 'applications' ? 'active' : ''}
            onClick={() => setActiveTab('applications')}
          >
            Applications
          </button>
        </div>
        
        {activeTab === 'jobs' && (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <h2>My Job Postings</h2>
              <button 
                className="btn btn-primary"
                onClick={() => setShowJobForm(!showJobForm)}
              >
                {showJobForm ? 'Cancel' : 'Post New Job'}
              </button>
            </div>
            
            {showJobForm && (
              <div className="job-form">
                <h3>Post New Job</h3>
                <form onSubmit={handleCreateJob}>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="jobTitle">Job Title *</label>
                      <input
                        type="text"
                        id="jobTitle"
                        value={jobTitle}
                        onChange={(e) => setJobTitle(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="jobLocation">Location *</label>
                      <input
                        type="text"
                        id="jobLocation"
                        value={jobLocation}
                        onChange={(e) => setJobLocation(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="jobType">Job Type *</label>
                      <select
                        id="jobType"
                        value={jobType}
                        onChange={(e) => setJobType(e.target.value)}
                        required
                      >
                        <option value="">Select Type</option>
                        <option value="Full-time">Full-time</option>
                        <option value="Part-time">Part-time</option>
                        <option value="Contract">Contract</option>
                        <option value="Freelance">Freelance</option>
                        <option value="Internship">Internship</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label htmlFor="jobExperienceLevel">Experience Level *</label>
                      <select
                        id="jobExperienceLevel"
                        value={jobExperienceLevel}
                        onChange={(e) => setJobExperienceLevel(e.target.value)}
                        required
                      >
                        <option value="">Select Level</option>
                        <option value="Entry">Entry</option>
                        <option value="Mid">Mid</option>
                        <option value="Senior">Senior</option>
                        <option value="Executive">Executive</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="jobSalaryMin">Minimum Salary ($)</label>
                      <input
                        type="number"
                        id="jobSalaryMin"
                        value={jobSalaryMin}
                        onChange={(e) => setJobSalaryMin(e.target.valueAsNumber || '')}
                        min="0"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="jobSalaryMax">Maximum Salary ($)</label>
                      <input
                        type="number"
                        id="jobSalaryMax"
                        value={jobSalaryMax}
                        onChange={(e) => setJobSalaryMax(e.target.valueAsNumber || '')}
                        min="0"
                      />
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="jobClosingDate">Closing Date *</label>
                    <input
                      type="date"
                      id="jobClosingDate"
                      value={jobClosingDate}
                      onChange={(e) => setJobClosingDate(e.target.value)}
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="jobDescription">Job Description *</label>
                    <textarea
                      id="jobDescription"
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      rows={5}
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="jobRequirements">Requirements *</label>
                    <textarea
                      id="jobRequirements"
                      value={jobRequirements}
                      onChange={(e) => setJobRequirements(e.target.value)}
                      rows={5}
                      required
                    />
                  </div>
                  
                  <button type="submit" className="btn btn-primary">Post Job</button>
                </form>
              </div>
            )}
            
            {jobs.length > 0 ? (
              <div className="jobs-list">
                {jobs.map(job => (
                  <div key={job._id} className="job-item">
                    <div className="job-header">
                      <h3>{job.title}</h3>
                      <span className={`status ${job.status}`}>{job.status}</span>
                    </div>
                    <p className="job-meta">
                      <span className="location">{job.location}</span>
                      <span className="type">{job.type}</span>
                      <span className="date">Posted: {new Date(job.datePosted).toLocaleDateString()}</span>
                    </p>
                    <p className="job-description">{job.description.substring(0, 100)}...</p>
                    <div className="job-actions">
                      <button className="btn btn-outline">Edit</button>
                      <button className="btn btn-danger">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p>You haven't posted any jobs yet.</p>
            )}
          </div>
        )}
        
        {activeTab === 'applications' && (
          <div className="dashboard-content">
            <h2>Job Applications</h2>
            
            {loading ? (
              <p>Loading applications...</p>
            ) : applications.length > 0 ? (
              <div className="applications-list">
                {applications.map(app => (
                  <div key={app._id} className="application-item">
                    <div className="application-header">
                      <h3>{app.applicant.name}</h3>
                      <span className={`status ${app.status}`}>{app.status}</span>
                    </div>
                    <p className="application-meta">
                      <span className="email">{app.applicant.email}</span>
                      <span className="date">Applied: {new Date(app.appliedAt).toLocaleDateString()}</span>
                    </p>
                    <p className="cover-letter">{app.coverLetter}</p>
                    <div className="application-actions">
                      <button 
                        className="btn btn-success"
                        onClick={() => handleUpdateApplicationStatus(app._id, 'accepted')}
                        disabled={app.status === 'accepted'}
                      >
                        Accept
                      </button>
                      <button 
                        className="btn btn-warning"
                        onClick={() => handleUpdateApplicationStatus(app._id, 'rejected')}
                        disabled={app.status === 'rejected'}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p>No applications to review.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployerDashboard;