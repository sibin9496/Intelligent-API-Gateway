const MetricCard = ({ title, value, icon: Icon, color = 'primary' }) => {
  // Map color prop to actual Tailwind classes (dynamic classes don't work in Tailwind)
  const colorMap = {
    'primary': 'text-primary',
    'danger': 'text-red-500',
    'success': 'text-emerald-500',
    'warning': 'text-amber-500',
    'red-500': 'text-red-500',
    'green-500': 'text-green-500',
    'blue-500': 'text-blue-500',
    'yellow-500': 'text-yellow-500',
    'purple-500': 'text-purple-500',
    'indigo-500': 'text-indigo-500'
  };

  const iconColor = colorMap[color] || 'text-primary';

  return (
    <div className="bg-white p-6 rounded-lg shadow-soft hover:shadow-hover transition-all duration-200 hover:-translate-y-1">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm text-gray-500 uppercase tracking-wider">{title}</h3>
          <p className="text-3xl font-bold mt-2 text-gray-800">{value}</p>
        </div>
        {Icon && <Icon className={`${iconColor} opacity-80`} size={32} />}
      </div>
    </div>
  );
};

export default MetricCard;