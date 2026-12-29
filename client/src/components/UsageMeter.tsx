'use client';

import { gql, useQuery } from '@apollo/client';
import { useSession } from 'next-auth/react';
import {
  Box,
  Tooltip,
  Typography,
  LinearProgress,
  Popover,
  Paper,
  Button,
  Divider,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import { useState } from 'react';

const MY_USAGE = gql`
  query MyUsage {
    myUsage {
      nicheSearches
      hookGenerations
      nicheSearchesLimit
      hookGenerationsLimit
      nicheSearchesRemaining
      hookGenerationsRemaining
      plan
      resetAt
    }
  }
`;

function MiniBar({
  used,
  limit,
  color,
}: {
  used: number;
  limit: number;
  color: 'primary' | 'warning' | 'error';
}) {
  const pct = Math.min(100, (used / limit) * 100);
  return (
    <LinearProgress
      variant="determinate"
      value={pct}
      color={color}
      sx={{ height: 4, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.15)' }}
    />
  );
}

function barColor(used: number, limit: number): 'primary' | 'warning' | 'error' {
  const pct = used / limit;
  if (pct >= 1) return 'error';
  if (pct >= 0.7) return 'warning';
  return 'primary';
}

export function UsageMeter() {
  const { data: session } = useSession();
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);

  const { data, loading } = useQuery(MY_USAGE, {
    skip: !session,
    fetchPolicy: 'cache-and-network',
  });

  if (!session || loading || !data) return null;

  const { nicheSearches, hookGenerations, nicheSearchesLimit, hookGenerationsLimit, plan, resetAt } =
    data.myUsage;

  const resetDate = new Date(resetAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  const searchColor = barColor(nicheSearches, nicheSearchesLimit);
  const hookColor = barColor(hookGenerations, hookGenerationsLimit);
  const atLimit = searchColor === 'error' || hookColor === 'error';

  return (
    <>
      <Tooltip title="View usage" arrow>
        <Box
          onClick={(e) => setAnchor(e.currentTarget)}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.75,
            cursor: 'pointer',
            px: 1.5,
            py: 0.5,
            borderRadius: 2,
            border: '1px solid',
            borderColor: atLimit ? 'error.main' : 'rgba(255,255,255,0.2)',
            '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' },
            ml: 1,
          }}
        >
          <Box sx={{ width: 60 }}>
            <MiniBar used={nicheSearches} limit={nicheSearchesLimit} color={searchColor} />
            <Box sx={{ mt: 0.5 }}>
              <MiniBar used={hookGenerations} limit={hookGenerationsLimit} color={hookColor} />
            </Box>
          </Box>
          <Typography variant="caption" sx={{ opacity: 0.8, fontSize: '0.65rem' }}>
            {plan}
          </Typography>
        </Box>
      </Tooltip>

      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ sx: { mt: 1 } }}
      >
        <Paper sx={{ p: 2.5, minWidth: 260 }}>
          <Typography variant="subtitle2" fontWeight={700} gutterBottom>
            Monthly Usage
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
            Resets {resetDate} · {plan.charAt(0).toUpperCase() + plan.slice(1)} plan
          </Typography>

          {/* Niche Searches */}
          <Box sx={{ mb: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <SearchIcon sx={{ fontSize: 14 }} />
                <Typography variant="caption">Niche Searches</Typography>
              </Box>
              <Typography variant="caption" fontWeight={600}>
                {nicheSearches} / {nicheSearchesLimit}
              </Typography>
            </Box>
            <MiniBar used={nicheSearches} limit={nicheSearchesLimit} color={searchColor} />
            {searchColor === 'error' && (
              <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                Limit reached
              </Typography>
            )}
          </Box>

          {/* Hook Generations */}
          <Box sx={{ mb: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <AutoAwesomeIcon sx={{ fontSize: 14 }} />
                <Typography variant="caption">Hook Generations</Typography>
              </Box>
              <Typography variant="caption" fontWeight={600}>
                {hookGenerations} / {hookGenerationsLimit}
              </Typography>
            </Box>
            <MiniBar used={hookGenerations} limit={hookGenerationsLimit} color={hookColor} />
            {hookColor === 'error' && (
              <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                Limit reached
              </Typography>
            )}
          </Box>

          <Divider sx={{ my: 1.5 }} />

          <Button
            fullWidth
            variant="contained"
            size="small"
            startIcon={<RocketLaunchIcon />}
            disabled
            sx={{
              fontWeight: 600,
              background: 'linear-gradient(90deg, #6366f1, #ec4899)',
              '&.Mui-disabled': {
                background: 'linear-gradient(90deg, #6366f1aa, #ec4899aa)',
                color: '#fff',
              },
            }}
          >
            Upgrade — Coming Soon
          </Button>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: 'block', textAlign: 'center', mt: 1 }}
          >
            Pro: 50 searches · 100 hooks/mo
          </Typography>
        </Paper>
      </Popover>
    </>
  );
}
