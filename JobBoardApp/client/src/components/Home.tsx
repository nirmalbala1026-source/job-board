import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

interface Job {
  _id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  salary: {
    min: number;
    max: number;
  };
  type: string;
  datePosted: string;
}

const Home: React.FC = () => {
  const [featuredJobs, setFeaturedJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch featured jobs
    const fetchFeaturedJobs = async () => {
      try {
        const response = await fetch('/api/jobs?limit=6');
        const data = await response.json();
        setFeaturedJobs(data.jobs || []);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching featured jobs:', error);
        setLoading(false);
      }
    };

    fetchFeaturedJobs();
  }, []);

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-content">
          <h1>Connect with Your Dream Job</h1>
          <p>Join Employ Connect to find top employers and advance your career</p>
          <div className="hero-buttons">
            <Link to="/jobs" className="btn btn-primary">Browse Jobs</Link>
            <Link to="/register" className="btn btn-secondary">Post a Job</Link>
          </div>
        </div>
      </section>

      <section className="featured-jobs">
        <div className="container">
          <h2>Featured Jobs</h2>
          {loading ? (
            <p>Loading featured jobs...</p>
          ) : featuredJobs.length > 0 ? (
            <div className="jobs-grid">
              {featuredJobs.map((job) => (
                <div key={job._id} className="job-card">
                  <h3>{job.title}</h3>
                  <p className="company">{job.company || 'Company Name'}</p>
                  <p className="location">{job.location}</p>
                  <p className="salary">
                    ${job.salary.min?.toLocaleString()} - ${job.salary.max?.toLocaleString()} 
                    {job.salary.min || job.salary.max ? ' per year' : ''}
                  </p>
                  <p className="type">{job.type}</p>
                  <p className="date">Posted: {new Date(job.datePosted).toLocaleDateString()}</p>
                  <Link to={`/job/${job._id}`} className="view-details">View Details</Link>
                </div>
              ))}
            </div>
          ) : (
            <p>No featured jobs available at the moment.</p>
          )}
          <div className="view-all">
            <Link to="/jobs" className="btn btn-outline">View All Jobs</Link>
          </div>
        </div>
      </section>

      <section className="how-it-works">
        <div className="container">
          <h2>How It Works</h2>
          <div className="steps">
            <div className="step">
              <div className="step-number">1</div>
              <h3>Create Account</h3>
              <p>Sign up as a job seeker or employer to get started</p>
            </div>
            <div className="step">
              <div className="step-number">2</div>
              <h3>Search & Apply</h3>
              <p>Browse through thousands of job listings and apply</p>
            </div>
            <div className="step">
              <div className="step-number">3</div>
              <h3>Get Hired</h3>
              <p>Connect with employers and land your dream job</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;