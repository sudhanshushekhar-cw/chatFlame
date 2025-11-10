function ProfileCard({ profile, onChat }) {
  return (
    <div className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-200 hover:-translate-y-1">
      <div className="relative h-48 bg-gray-200">
        <img
          src={profile.image}
          alt={profile.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/400x400?text=' + profile.name;
          }}
        />
        <div className="absolute bottom-3 left-3 bg-black/50 text-white text-xs px-2 py-1 rounded-full backdrop-blur">
          Online
        </div>
      </div>
      <div className="p-3">
        <h3 className="text-base font-semibold text-gray-900 mb-1">{profile.name}</h3>
        <p className="text-gray-600 text-xs mb-3 line-clamp-2">{profile.bio}</p>
        <button
          onClick={onChat}
          className="w-full bg-purple-600 text-white py-2 px-4 rounded-xl hover:bg-purple-700 transition font-semibold text-sm"
        >
          Start Chat
        </button>
      </div>
    </div>
  );
}

export default ProfileCard;

