import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './CandidateDashboard.css';

interface Application {
  _id: string;
  job: {
    _id: string;
    title: string;
    description: string;
    location: string;
  };
  status: string;
  appliedAt: string;
}

const CandidateDashboard: React.FC = () => {
  const { state } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'applications'>('applications');
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Profile state
  const [profile, setProfile] = useState({
    bio: '',
    skills: [''],
    experience: [{ title: '', company: '', start: '', end: '', description: '' }],
    education: [{ school: '', degree: '', fieldOfStudy: '', start: '', end: '' }],
    resume: ''
  });
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (state.isAuthenticated && state.user?.role === 'candidate') {
      fetchApplications();
      fetchProfile();
    }
  }, [state]);

  const fetchApplications = async () => {
    try {
      const response = await fetch('/api/applications/my-applications', {
        headers: {
          'x-auth-token': state.token || '',
        },
      });
      const data = await response.json();
      setApplications(data);
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProfile = async () => {
    try {
      const response = await fetch('/api/auth/user', {
        headers: {
          'x-auth-token': state.token || '',
        },
      });
      const userData = await response.json();
      if (userData.profile) {
        setProfile(userData.profile);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await fetch('/api/auth/user', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': state.token || '',
        },
        body: JSON.stringify({ profile }),
      });
      
      if (response.ok) {
        setIsEditing(false);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const handleAddSkill = () => {
    setProfile({
      ...profile,
      skills: [...profile.skills, '']
    });
  };

  const handleSkillChange = (index: number, value: string) => {
    const newSkills = [...profile.skills];
    newSkills[index] = value;
    setProfile({
      ...profile,
      skills: newSkills
    });
  };

  const handleRemoveSkill = (index: number) => {
    const newSkills = profile.skills.filter((_, i) => i !== index);
    setProfile({
      ...profile,
      skills: newSkills
    });
  };

  if (!state.isAuthenticated) {
    return (
      <div className="candidate-dashboard">
        <div className="container">
          <h1>Please log in to access your dashboard</h1>
        </div>
      </div>
    );
  }

  if (state.user?.role !== 'candidate') {
    return (
      <div className="candidate-dashboard">
        <div className="container">
          <h1>Access denied. Candidate account required.</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="candidate-dashboard">
      <div className="container">
        <h1>Candidate Dashboard</h1>
        
        <div className="dashboard-nav">
          <button 
            className={activeTab === 'profile' ? 'active' : ''}
            onClick={() => setActiveTab('profile')}
          >
            My Profile
          </button>
          <button 
            className={activeTab === 'applications' ? 'active' : ''}
            onClick={() => setActiveTab('applications')}
          >
            My Applications
          </button>
        </div>
        
        {activeTab === 'profile' && (
          <div className="dashboard-content">
            <div className="profile-header">
              <h2>Profile Information</h2>
              {!isEditing && (
                <button 
                  className="btn btn-primary"
                  onClick={() => setIsEditing(true)}
                >
                  Edit Profile
                </button>
              )}
            </div>
            
            {isEditing ? (
              <form onSubmit={handleUpdateProfile} className="profile-form">
                <div className="form-group">
                  <label htmlFor="bio">Bio</label>
                  <textarea
                    id="bio"
                    value={profile.bio}
                    onChange={(e) => setProfile({...profile, bio: e.target.value})}
                    rows={4}
                  />
                </div>
                
                <div className="form-group">
                  <label>Skills</label>
                  {profile.skills.map((skill, index) => (
                    <div key={index} className="skill-input">
                      <input
                        type="text"
                        value={skill}
                        onChange={(e) => handleSkillChange(index, e.target.value)}
                        placeholder="Add a skill"
                      />
                      <button 
                        type="button" 
                        className="btn btn-danger"
                        onClick={() => handleRemoveSkill(index)}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                  <button 
                    type="button" 
                    className="btn btn-outline"
                    onClick={handleAddSkill}
                  >
                    Add Skill
                  </button>
                </div>
                
                <div className="form-group">
                  <label>Experience</label>
                  {profile.experience.map((exp, index) => (
                    <div key={index} className="experience-item">
                      <input
                        type="text"
                        value={exp.title}
                        onChange={(e) => {
                          const newExp = [...profile.experience];
                          newExp[index].title = e.target.value;
                          setProfile({...profile, experience: newExp});
                        }}
                        placeholder="Job Title"
                      />
                      <input
                        type="text"
                        value={exp.company}
                        onChange={(e) => {
                          const newExp = [...profile.experience];
                          newExp[index].company = e.target.value;
                          setProfile({...profile, experience: newExp});
                        }}
                        placeholder="Company"
                      />
                      <div className="date-row">
                        <input
                          type="text"
                          value={exp.start}
                          onChange={(e) => {
                            const newExp = [...profile.experience];
                            newExp[index].start = e.target.value;
                            setProfile({...profile, experience: newExp});
                          }}
                          placeholder="Start Date"
                        />
                        <input
                          type="text"
                          value={exp.end}
                          onChange={(e) => {
                            const newExp = [...profile.experience];
                            newExp[index].end = e.target.value;
                            setProfile({...profile, experience: newExp});
                          }}
                          placeholder="End Date"
                        />
                      </div>
                      <textarea
                        value={exp.description}
                        onChange={(e) => {
                          const newExp = [...profile.experience];
                          newExp[index].description = e.target.value;
                          setProfile({...profile, experience: newExp});
                        }}
                        placeholder="Description"
                        rows={3}
                      />
                    </div>
                  ))}
                </div>
                
                <div className="form-group">
                  <label>Education</label>
                  {profile.education.map((edu, index) => (
                    <div key={index} className="education-item">
                      <input
                        type="text"
                        value={edu.school}
                        onChange={(e) => {
                          const newEdu = [...profile.education];
                          newEdu[index].school = e.target.value;
                          setProfile({...profile, education: newEdu});
                        }}
                        placeholder="School"
                      />
                      <input
                        type="text"
                        value={edu.degree}
                        onChange={(e) => {
                          const newEdu = [...profile.education];
                          newEdu[index].degree = e.target.value;
                          setProfile({...profile, education: newEdu});
                        }}
                        placeholder="Degree"
                      />
                      <input
                        type="text"
                        value={edu.fieldOfStudy}
                        onChange={(e) => {
                          const newEdu = [...profile.education];
                          newEdu[index].fieldOfStudy = e.target.value;
                          setProfile({...profile, education: newEdu});
                        }}
                        placeholder="Field of Study"
                      />
                      <div className="date-row">
                        <input
                          type="text"
                          value={edu.start}
                          onChange={(e) => {
                            const newEdu = [...profile.education];
                            newEdu[index].start = e.target.value;
                            setProfile({...profile, education: newEdu});
                          }}
                          placeholder="Start Date"
                        />
                        <input
                          type="text"
                          value={edu.end}
                          onChange={(e) => {
                            const newEdu = [...profile.education];
                            newEdu[index].end = e.target.value;
                            setProfile({...profile, education: newEdu});
                          }}
                          placeholder="End Date"
                        />
                      </div>
                    </div>
                  ))}
                </div>
                
                <button type="submit" className="btn btn-primary">Save Profile</button>
                <button 
                  type="button" 
                  className="btn btn-outline"
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </button>
              </form>
            ) : (
              <div className="profile-view">
                {profile.bio && (
                  <div className="profile-section">
                    <h3>Bio</h3>
                    <p>{profile.bio}</p>
                  </div>
                )}
                
                {profile.skills.length > 0 && (
                  <div className="profile-section">
                    <h3>Skills</h3>
                    <div className="skills-list">
                      {profile.skills.map((skill, index) => (
                        <span key={index} className="skill-tag">{skill}</span>
                      ))}
                    </div>
                  </div>
                )}
                
                {profile.experience.length > 0 && (
                  <div className="profile-section">
                    <h3>Experience</h3>
                    {profile.experience.map((exp, index) => (
                      <div key={index} className="experience-item">
                        <h4>{exp.title}</h4>
                        <p className="company">{exp.company}</p>
                        <p className="date">{exp.start} - {exp.end}</p>
                        <p>{exp.description}</p>
                      </div>
                    ))}
                  </div>
                )}
                
                {profile.education.length > 0 && (
                  <div className="profile-section">
                    <h3>Education</h3>
                    {profile.education.map((edu, index) => (
                      <div key={index} className="education-item">
                        <h4>{edu.degree} in {edu.fieldOfStudy}</h4>
                        <p className="school">{edu.school}</p>
                        <p className="date">{edu.start} - {edu.end}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        
        {activeTab === 'applications' && (
          <div className="dashboard-content">
            <h2>My Applications</h2>
            
            {loading ? (
              <p>Loading applications...</p>
            ) : applications.length > 0 ? (
              <div className="applications-list">
                {applications.map(app => (
                  <div key={app._id} className="application-item">
                    <div className="application-header">
                      <h3>{app.job.title}</h3>
                      <span className={`status ${app.status}`}>{app.status}</span>
                    </div>
                    <p className="application-meta">
                      <span className="location">{app.job.location}</span>
                      <span className="date">Applied: {new Date(app.appliedAt).toLocaleDateString()}</span>
                    </p>
                    <p className="job-description">{app.job.description.substring(0, 100)}...</p>
                    <div className="application-actions">
                      <button className="btn btn-outline">View Details</button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p>You haven't applied to any jobs yet.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CandidateDashboard;