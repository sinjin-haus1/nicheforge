'use client';

import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  Button,
  Chip,
  Divider,
  IconButton,
} from '@mui/material';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

interface UpgradeModalProps {
  open: boolean;
  onClose: () => void;
  limitType: 'nicheSearches' | 'hookGenerations' | null;
}

const LIMIT_COPY = {
  nicheSearches: {
    emoji: '🔍',
    title: "You've used all your niche searches",
    description: "You've hit the 5 search limit on the free plan this month.",
  },
  hookGenerations: {
    emoji: '⚡',
    title: "You've used all your hook generations",
    description: "You've hit the 10 hook generation limit on the free plan this month.",
  },
};

const PRO_FEATURES = [
  '50 niche searches per month',
  '100 hook generations per month',
  'Real-time YouTube competition data',
  'Export hooks to CSV',
  'Priority support',
];

const UNLIMITED_FEATURES = [
  'Unlimited niche searches',
  'Unlimited hook generations',
  'Everything in Pro',
  'Early access to new features',
];

export function UpgradeModal({ open, onClose, limitType }: UpgradeModalProps) {
  const copy = limitType ? LIMIT_COPY[limitType] : LIMIT_COPY.nicheSearches;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          background: 'linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%)',
          border: '1px solid rgba(99,102,241,0.3)',
        },
      }}
    >
      <DialogContent sx={{ p: 4, position: 'relative' }}>
        <IconButton
          onClick={onClose}
          size="small"
          sx={{ position: 'absolute', top: 12, right: 12, opacity: 0.6 }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>

        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Typography variant="h2" sx={{ mb: 1 }}>
            {copy.emoji}
          </Typography>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            {copy.title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {copy.description} Upgrade to keep going — or wait until your usage resets next month.
          </Typography>
        </Box>

        <Divider sx={{ my: 2.5, borderColor: 'rgba(255,255,255,0.1)' }} />

        {/* Plans */}
        <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
          {/* Pro */}
          <Box
            sx={{
              flex: 1,
              p: 2,
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'primary.main',
              bgcolor: 'rgba(99,102,241,0.08)',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="subtitle2" fontWeight={700}>Pro</Typography>
              <Typography variant="h6" fontWeight={800} color="primary.main">$19<Typography component="span" variant="caption">/mo</Typography></Typography>
            </Box>
            {PRO_FEATURES.map((f) => (
              <Box key={f} sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.5 }}>
                <CheckCircleIcon sx={{ fontSize: 14, color: 'primary.main' }} />
                <Typography variant="caption">{f}</Typography>
              </Box>
            ))}
            <Button
              fullWidth
              variant="contained"
              size="small"
              disabled
              sx={{
                mt: 2,
                fontWeight: 600,
                background: 'linear-gradient(90deg, #6366f1, #818cf8)',
                '&.Mui-disabled': {
                  background: 'linear-gradient(90deg, #6366f1aa, #818cf8aa)',
                  color: '#fff',
                },
              }}
            >
              Coming Soon
            </Button>
          </Box>

          {/* Unlimited */}
          <Box
            sx={{
              flex: 1,
              p: 2,
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'secondary.main',
              bgcolor: 'rgba(236,72,153,0.08)',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Box>
                <Typography variant="subtitle2" fontWeight={700}>Unlimited</Typography>
                <Chip label="Best value" size="small" color="secondary" sx={{ fontSize: '0.6rem', height: 16 }} />
              </Box>
              <Typography variant="h6" fontWeight={800} color="secondary.main">$49<Typography component="span" variant="caption">/mo</Typography></Typography>
            </Box>
            {UNLIMITED_FEATURES.map((f) => (
              <Box key={f} sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.5 }}>
                <CheckCircleIcon sx={{ fontSize: 14, color: 'secondary.main' }} />
                <Typography variant="caption">{f}</Typography>
              </Box>
            ))}
            <Button
              fullWidth
              variant="contained"
              color="secondary"
              size="small"
              disabled
              sx={{
                mt: 2,
                fontWeight: 600,
                '&.Mui-disabled': {
                  bgcolor: 'rgba(236,72,153,0.5)',
                  color: '#fff',
                },
              }}
            >
              Coming Soon
            </Button>
          </Box>
        </Box>

        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="caption" color="text.secondary">
            💌 Want early access?{' '}
            <Box
              component="a"
              href="mailto:hello@nicheforge.io?subject=Early Access"
              sx={{ color: 'primary.main', textDecoration: 'none' }}
            >
              Join the waitlist
            </Box>{' '}
            and we'll notify you when paid plans launch.
          </Typography>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
