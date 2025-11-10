import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiCall } from '../utils/auth';
import ProfileCard from './ProfileCard';

function Dashboard({ user, onLogout }) {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    try {
      const response = await apiCall('/profiles');
      setProfiles(response.profiles);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChat = (profileId) => {
    navigate(`/chat/${profileId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-600">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Welcome, {user?.name}!</h1>
            <p className="text-purple-100">Discover your matches</p>
          </div>
          <button
            onClick={onLogout}
            className="bg-white text-purple-600 px-6 py-2 rounded-lg hover:bg-purple-50 transition font-semibold"
          >
            Logout
          </button>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center text-white text-xl">Loading profiles...</div>
        ) : (
          <>
            <h2 className="text-2xl font-semibold text-white mb-6">
              Available Matches ({profiles.length})
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {profiles.map((profile) => (
                <ProfileCard
                  key={profile.id}
                  profile={profile}
                  onChat={() => handleChat(profile.id)}
                />
              ))}
            </div>
            {profiles.length === 0 && (
              <div className="text-center text-white text-xl mt-8">
                No profiles available at the moment.
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Dashboard;

