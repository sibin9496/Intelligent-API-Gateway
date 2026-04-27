import * as React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PremiumBentoLayout } from '../components/premium/PremiumBentoLayout';
import { DynamicFormRenderer } from '../components/premium/DynamicFormRenderer';

export default function OptionsManagementPremium() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  React.useEffect(() => {
    if (user && user.role !== 'admin') {
      navigate('/user-dashboard');
    }
  }, [user, navigate]);

  const selectedCategory = (location.state as any)?.selectedCategory ?? null;

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center text-[color:var(--premium-text-secondary)]">
        Loading…
      </div>
    );
  }

  return (
    <PremiumBentoLayout
      title="Options"
      subtitle="Schema-driven configuration settings"
      actions={
        <button
          type="button"
          onClick={() => navigate('/admin-dashboard')}
          className="rounded-xl border border-[color:var(--premium-border)] bg-[color:var(--premium-surface)] px-4 py-2 text-sm font-semibold text-[color:var(--premium-text-primary)] hover:bg-[color:var(--premium-surface-hover)] transition"
        >
          Back
        </button>
      }
    >
      <DynamicFormRenderer initialCategory={selectedCategory} />
    </PremiumBentoLayout>
  );
}

