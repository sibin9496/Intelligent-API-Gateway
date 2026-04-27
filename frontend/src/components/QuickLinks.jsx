import { useNavigate } from 'react-router-dom';
import { Lock, Zap, Settings, AlertCircle, Volume2, CreditCard, ChevronRight } from 'react-feather';

const quickOptions = [
  {
    id: 1,
    title: 'Security Settings',
    description: 'Manage 2FA, login limits & auth configs',
    icon: Lock,
    color: 'text-red-500',
    bg: 'bg-red-50',
    border: 'border-red-200',
    tab: 'security',
  },
  {
    id: 2,
    title: 'Performance',
    description: 'Tune rate limits & response configurations',
    icon: Zap,
    color: 'text-amber-500',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    tab: 'performance',
  },
  {
    id: 3,
    title: 'General Settings',
    description: 'Maintenance mode & core system configs',
    icon: Settings,
    color: 'text-blue-500',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    tab: 'general',
  },
  {
    id: 4,
    title: 'Notifications',
    description: 'Email digest & notification preferences',
    icon: Volume2,
    color: 'text-purple-500',
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    tab: 'notification',
  },
  {
    id: 5,
    title: 'Alerts',
    description: 'Configure system alert thresholds',
    icon: AlertCircle,
    color: 'text-orange-500',
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    tab: 'alert',
  },
  {
    id: 6,
    title: 'Payment Config',
    description: 'Payment gateway & billing settings',
    icon: CreditCard,
    color: 'text-green-500',
    bg: 'bg-green-50',
    border: 'border-green-200',
    tab: 'payment',
  },
];

const QuickLinks = () => {
  const navigate = useNavigate();

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-text-primary">Quick Settings</h3>
        <button
          onClick={() => navigate('/settings')}
          className="text-sm text-primary hover:underline font-medium"
        >
          View All →
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {quickOptions.map((option) => {
          const IconComponent = option.icon;
          return (
            <button
              key={option.id}
              onClick={() => navigate('/settings', { state: { initialTab: option.tab } })}
              className={`card cursor-pointer hover:shadow-lg transform hover:scale-105 transition-all text-left border ${option.border} group`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className={`${option.bg} ${option.color} p-3 rounded-lg group-hover:scale-110 transition-transform`}>
                  <IconComponent size={20} />
                </div>
                <ChevronRight size={18} className={`${option.color} opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all`} />
              </div>

              <h4 className="font-semibold text-text-primary mb-1 group-hover:text-primary transition-colors">{option.title}</h4>
              <p className="text-sm text-text-secondary">{option.description}</p>

              <div className="mt-3 flex items-center gap-2">
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${option.bg} ${option.color}`}>
                  {option.tab}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default QuickLinks;
