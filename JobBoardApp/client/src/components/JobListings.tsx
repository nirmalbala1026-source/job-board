import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './JobListings.css';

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
  experienceLevel: string;
  datePosted: string;
}

const JobListings: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const jobTypes = ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship'];
  const experienceLevels = ['Entry', 'Mid', 'Senior', 'Executive'];

  useEffect(() => {
    fetchJobs();
  }, [currentPage, searchTerm, location, jobType, experienceLevel]);

  const fetchJobs = async () => {
    try {
      const params = new URLSearchParams({
        search: searchTerm,
        location: location,
        type: jobType,
        experienceLevel: experienceLevel,
        page: currentPage.toString(),
        limit: '10'
      });

      const response = await fetch(`/api/jobs?${params}`);
      const data = await response.json();
      
      setJobs(data.jobs || []);
      setTotalPages(data.totalPages || 1);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchJobs();
  };

  const resetFilters = () => {
    setSearchTerm('');
    setLocation('');
    setJobType('');
    setExperienceLevel('');
    setCurrentPage(1);
  };

  return (
    <div className="job-listings">
      <div className="container">
        <h1>Find Your Perfect Job</h1>
        
        {/* Search and Filter Section */}
        <form className="search-form" onSubmit={handleSearch}>
          <div className="search-row">
            <input
              type="text"
              placeholder="Job title, keywords, or company"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <input
              type="text"
              placeholder="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="search-input"
            />
            <select
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
              className="search-input"
            >
              <option value="">All Types</option>
              {jobTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="search-input"
            >
              <option value="">All Levels</option>
              {experienceLevels.map(level => (
                <option key={level} value={level}>{level}</option>
              ))}
            </select>
            <button type="submit" className="btn btn-primary">Search</button>
            <button type="button" onClick={resetFilters} className="btn btn-outline">Reset</button>
          </div>
        </form>

        {/* Results Section */}
        <div className="results-section">
          <div className="results-header">
            <h2>Job Listings</h2>
            <p>{jobs.length} jobs found</p>
          </div>

          {loading ? (
            <p>Loading jobs...</p>
          ) : jobs.length > 0 ? (
            <div className="jobs-list">
              {jobs.map((job) => (
                <div key={job._id} className="job-item">
                  <div className="job-header">
                    <h3>
                      <Link to={`/job/${job._id}`}>{job.title}</Link>
                    </h3>
                    <span className="job-type">{job.type}</span>
                  </div>
                  <p className="company">{job.company || 'Company Name'}</p>
                  <p className="location">{job.location}</p>
                  <p className="salary">
                    {job.salary.min && job.salary.max ? (
                      `$${job.salary.min.toLocaleString()} - $${job.salary.max.toLocaleString()} per year`
                    ) : (
                      'Salary not specified'
                    )}
                  </p>
                  <p className="experience-level">Experience Level: {job.experienceLevel}</p>
                  <p className="date-posted">Posted: {new Date(job.datePosted).toLocaleDateString()}</p>
                  <div className="job-actions">
                    <Link to={`/job/${job._id}`} className="btn btn-primary">View Details</Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p>No jobs found matching your criteria.</p>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="btn btn-outline"
              >
                Previous
              </button>
              <span className="page-info">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="btn btn-outline"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobListings;