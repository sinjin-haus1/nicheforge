'use client';

import { useState, useEffect } from 'react';
import { gql, useQuery, useMutation } from '@apollo/client';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  TextField,
  Box,
  Chip,
  CircularProgress,
  Alert,
  AppBar,
  Toolbar,
  InputAdornment,
  Tabs,
  Tab,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  LinearProgress,
  IconButton,
  Tooltip,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import WhatshotIcon from '@mui/icons-material/Whatshot';

const GET_NICHES = gql`
  query GetNiches {
    niches {
      id
      name
      category
      competition
      trendScore
      estimatedRevenue
      difficulty
      monetizationPotential
    }
  }
`;

const GET_TRENDING = gql`
  query GetTrending {
    trendingFaceless {
      id
      name
      category
      competition
      trendScore
      estimatedRevenue
    }
  }
`;

const GET_ANALYSIS = gql`
  query AnalyzeCompetition($nicheId: ID!) {
    analyzeCompetition(nicheId: $nicheId) {
      competitionLevel
      competitorCount
      avgChannelAge
      avgSubscribers
      saturationLevel
      opportunityScore
      recommendations
    }
  }
`;

const GET_REVENUE = gql`
  query EstimateRevenue($nicheId: ID!) {
    estimateRevenue(nicheId: $nicheId) {
      estimatedMonthlyViews
      estimatedCPM
      estimatedMonthlyRevenue
      revenueRange
      monetizationMethods
    }
  }
`;

const GET_HOOKS = gql`
  query GetHooks {
    hooks {
      id
      text
      type
      viralPotential
      niche
      views
      category
    }
  }
`;

const GET_HOOKS_BY_NICHE = gql`
  query GetHooksByNiche($niche: String!) {
    hooksByNiche(niche: $niche) {
      id
      text
      type
      viralPotential
      niche
      views
      category
    }
  }
`;

const GET_HOOKS_BY_TYPE = gql`
  query GetHooksByType($type: String!) {
    hooksByType(type: $type) {
      id
      text
      type
      viralPotential
      niche
      views
      category
    }
  }
`;

const GENERATE_HOOKS = gql`
  query GenerateHooks($niche: String!, $count: Int) {
    generateHooks(niche: $niche, count: $count) {
      id
      text
      type
      viralPotential
      niche
      views
      category
    }
  }
`;

const GET_TOP_HOOKS = gql`
  query GetTopHooks($limit: Int) {
    topHooks(limit: $limit) {
      id
      text
      type
      viralPotential
      niche
      views
      category
    }
  }
`;

const CREATE_HOOK = gql`
  mutation CreateHook($input: HookInput!) {
    createHook(input: $input) {
      id
      text
      type
      viralPotential
      niche
    }
  }
`;

interface Niche {
  id: string;
  name: string;
  category: string;
  competition: string;
  trendScore: number;
  estimatedRevenue: string;
  difficulty: string;
  monetizationPotential: string;
}

interface Hook {
  id: string;
  text: string;
  type: string;
  viralPotential: number;
  niche: string;
  views: number;
  category: string;
  saved?: boolean;
}

function getCompetitionColor(competition: string) {
  switch (competition?.toLowerCase()) {
    case 'low':
      return 'success';
    case 'medium':
      return 'warning';
    case 'high':
      return 'error';
    default:
      return 'default';
  }
}

function getDifficultyColor(difficulty: string) {
  switch (difficulty?.toLowerCase()) {
    case 'beginner':
      return 'success';
    case 'intermediate':
      return 'warning';
    case 'advanced':
      return 'error';
    default:
      return 'default';
  }
}

function getHookTypeColor(type: string) {
  switch (type?.toLowerCase()) {
    case 'question':
      return 'info';
    case 'shock':
      return 'error';
    case 'promise':
      return 'success';
    case 'story':
      return 'warning';
    case 'list':
      return 'secondary';
    case 'how-to':
      return 'primary';
    default:
      return 'default';
  }
}

function getViralScoreColor(score: number) {
  if (score >= 9) return '#ff4444';
  if (score >= 7) return '#ff8800';
  if (score >= 5) return '#ffcc00';
  return '#88cc00';
}

export default function HomePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedNiche, setSelectedNiche] = useState<Niche | null>(null);
  const [showTrending, setShowTrending] = useState(false);
  const [currentTab, setCurrentTab] = useState(0);
  
  // Hooks module state
  const [hookNiche, setHookNiche] = useState('');
  const [hookType, setHookType] = useState('');
  const [hookCount, setHookCount] = useState(10);
  const [savedHooks, setSavedHooks] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { data: nichesData, loading: nichesLoading, error: nichesError } = useQuery(GET_NICHES, {
    skip: !mounted || showTrending || currentTab !== 0,
  });

  const { data: trendingData, loading: trendingLoading } = useQuery(GET_TRENDING, {
    skip: !mounted || !showTrending || currentTab !== 0,
  });

  const { data: hooksData, loading: hooksLoading, refetch: refetchHooks } = useQuery(GET_HOOKS, {
    skip: !mounted || currentTab !== 1,
  });

  const { data: nicheHooksData, loading: nicheHooksLoading, refetch: refetchNicheHooks } = useQuery(GET_HOOKS_BY_NICHE, {
    skip: !mounted || !hookNiche || currentTab !== 1,
    variables: { niche: hookNiche },
  });

  const { data: typeHooksData, loading: typeHooksLoading } = useQuery(GET_HOOKS_BY_TYPE, {
    skip: !mounted || !hookType || currentTab !== 1,
    variables: { type: hookType },
  });

  const { data: topHooksData, loading: topHooksLoading } = useQuery(GET_TOP_HOOKS, {
    skip: !mounted || currentTab !== 1,
    variables: { limit: 10 },
  });

  const [generateHooks, { loading: generatingHooks }] = useMutation(GENERATE_HOOKS, {
    onCompleted: () => {
      refetchHooks();
      refetchNicheHooks();
    },
  });

  const [createHook] = useMutation(CREATE_HOOK);

  const { data: analysisData, loading: analysisLoading } = useQuery(GET_ANALYSIS, {
    skip: !mounted || !selectedNiche || currentTab !== 0,
    variables: { nicheId: selectedNiche?.id },
  });

  const { data: revenueData, loading: revenueLoading } = useQuery(GET_REVENUE, {
    skip: !mounted || !selectedNiche || currentTab !== 0,
    variables: { nicheId: selectedNiche?.id },
  });

  const niches = showTrending ? trendingData?.trendingFaceless || [] : nichesData?.niches || [];
  const filteredNiches = niches.filter((niche: Niche) =>
    niche.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    niche.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const allHooks = hooksData?.hooks || [];
  const nicheHooks = nicheHooksData?.hooksByNiche || [];
  const typeHooks = typeHooksData?.hooksByType || [];
  const topHooks = topHooksData?.topHooks || [];

  const displayHooks = hookNiche ? nicheHooks : hookType ? typeHooks : topHooks.length > 0 ? topHooks : allHooks;

  const handleGenerateHooks = async () => {
    if (!hookNiche.trim()) {
      alert('Please enter a niche');
      return;
    }
    await generateHooks({ variables: { niche: hookNiche, count: hookCount } });
  };

  const handleSaveHook = (hookId: string) => {
    setSavedHooks(prev => 
      prev.includes(hookId) 
        ? prev.filter(id => id !== hookId)
        : [...prev, hookId]
    );
  };

  const handleCopyHook = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Hook copied to clipboard!');
  };

  const handleCreateCustomHook = async (text: string, type: string) => {
    await createHook({
      variables: {
        input: {
          text,
          type,
          viralPotential: Math.floor(Math.random() * 3) + 8,
          niche: hookNiche || 'custom',
          views: 0,
          category: type,
        }
      }
    });
    refetchHooks();
  };

  if (!mounted) {
    return (
      <Box sx={{ flexGrow: 1, minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ flexGrow: 1, minHeight: '100vh', pb: 4 }}>
      <AppBar position="static" sx={{ mb: 4 }}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            🔨 NicheForge
          </Typography>
          <Tabs 
            value={currentTab} 
            onChange={(_, newValue) => setCurrentTab(newValue)}
            sx={{ mr: 2 }}
          >
            <Tab label="Niche Discovery" />
            <Tab label="🎬 Viral Hooks" />
          </Tabs>
          <Button
            color="inherit"
            startIcon={<TrendingUpIcon />}
            onClick={() => setShowTrending(!showTrending)}
          >
            {showTrending ? 'All Niches' : 'Trending'}
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg">
        {currentTab === 0 ? (
          <>
            <Box sx={{ mb: 4, textAlign: 'center' }}>
              <Typography variant="h3" component="h1" gutterBottom>
                Find Your Perfect Faceless YouTube Niche
              </Typography>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                Analyze competition, trends, and revenue potential for your next viral channel
              </Typography>

              <TextField
                fullWidth
                variant="outlined"
                placeholder="Search niches by name or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                sx={{ mt: 3, maxWidth: 600 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Box>

            {nichesLoading || trendingLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <CircularProgress />
              </Box>
            ) : nichesError ? (
              <Alert severity="error">
                Error loading niches: {nichesError.message}
              </Alert>
            ) : (
              <Grid container spacing={3}>
                {filteredNiches.map((niche: Niche) => (
                  <Grid size={{ xs: 12, sm: 6, md: 4 }} key={niche.id}>
                    <Card
                      sx={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        transition: 'transform 0.2s',
                        '&:hover': {
                          transform: 'scale(1.02)',
                        },
                      }}
                    >
                      <CardContent sx={{ flexGrow: 1 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="h6" component="h2">
                            {niche.name}
                          </Typography>
                          <Chip
                            label={niche.category}
                            size="small"
                            color="primary"
                            variant="outlined"
                          />
                        </Box>

                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                          <Chip
                            label={`Competition: ${niche.competition || 'N/A'}`}
                            size="small"
                            color={getCompetitionColor(niche.competition) as any}
                          />
                          <Chip
                            label={`Difficulty: ${niche.difficulty || 'N/A'}`}
                            size="small"
                            color={getDifficultyColor(niche.difficulty) as any}
                          />
                        </Box>

                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <TrendingUpIcon color="primary" sx={{ mr: 0.5 }} />
                            <Typography variant="body2">
                              Trend: {niche.trendScore || 0}/100
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <AttachMoneyIcon color="success" sx={{ mr: 0.5 }} />
                            <Typography variant="body2">
                              {niche.estimatedRevenue || 'N/A'}
                            </Typography>
                          </Box>
                        </Box>
                      </CardContent>
                      <CardActions>
                        <Button
                          size="small"
                          startIcon={<AnalyticsIcon />}
                          onClick={() => setSelectedNiche(niche)}
                          fullWidth
                        >
                          Analyze
                        </Button>
                      </CardActions>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}

            {selectedNiche && (
              <Box sx={{ mt: 4 }}>
                <Typography variant="h5" gutterBottom>
                  Analysis: {selectedNiche.name}
                </Typography>

                {analysisLoading || revenueLoading ? (
                  <CircularProgress />
                ) : (
                  <Grid container spacing={3}>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <Card>
                        <CardContent>
                          <Typography variant="h6" gutterBottom>
                            📊 Competition Analysis
                          </Typography>
                          {analysisData?.analyzeCompetition && (
                            <>
                              <Typography>
                                Competition Level: <strong>{analysisData.analyzeCompetition.competitionLevel}</strong>
                              </Typography>
                              <Typography>
                                Competitor Count: <strong>{analysisData.analyzeCompetition.competitorCount}</strong>
                              </Typography>
                              <Typography>
                                Avg Channel Age: <strong>{analysisData.analyzeCompetition.avgChannelAge} months</strong>
                              </Typography>
                              <Typography>
                                Avg Subscribers: <strong>{analysisData.analyzeCompetition.avgSubscribers.toLocaleString()}</strong>
                              </Typography>
                              <Typography>
                                Saturation: <strong>{analysisData.analyzeCompetition.saturationLevel}</strong>
                              </Typography>
                              <Typography variant="h6" color="primary" sx={{ mt: 2 }}>
                                Opportunity Score: {analysisData.analyzeCompetition.opportunityScore}/100
                              </Typography>
                              <Box sx={{ mt: 2 }}>
                                <Typography variant="subtitle2">Recommendations:</Typography>
                                <ul>
                                  {analysisData.analyzeCompetition.recommendations.map((rec: string, i: number) => (
                                    <li key={i}>{rec}</li>
                                  ))}
                                </ul>
                              </Box>
                            </>
                          )}
                        </CardContent>
                      </Card>
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                      <Card>
                        <CardContent>
                          <Typography variant="h6" gutterBottom>
                            💰 Revenue Estimation
                          </Typography>
                          {revenueData?.estimateRevenue && (
                            <>
                              <Typography>
                                Monthly Views: <strong>{revenueData.estimateRevenue.estimatedMonthlyViews}</strong>
                              </Typography>
                              <Typography>
                                CPM: <strong>{revenueData.estimateRevenue.estimatedCPM}</strong>
                              </Typography>
                              <Typography variant="h5" color="success.main" sx={{ my: 2 }}>
                                {revenueData.estimateRevenue.estimatedMonthlyRevenue}
                              </Typography>
                              <Typography>
                                Revenue Range: <strong>{revenueData.estimateRevenue.revenueRange}</strong>
                              </Typography>
                              <Box sx={{ mt: 2 }}>
                                <Typography variant="subtitle2">Monetization Methods:</Typography>
                                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                  {revenueData.estimateRevenue.monetizationMethods.map((method: string) => (
                                    <Chip key={method} label={method} size="small" />
                                  ))}
                                </Box>
                              </Box>
                            </>
                          )}
                        </CardContent>
                      </Card>
                    </Grid>
                  </Grid>
                )}
              </Box>
            )}
          </>
        ) : (
          // Hooks Module UI
          <>
            <Box sx={{ mb: 4, textAlign: 'center' }}>
              <Typography variant="h3" component="h1" gutterBottom>
                🎬 Viral Shorts Hook Generator
              </Typography>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                Generate scroll-stopping hooks for your YouTube Shorts
              </Typography>
            </Box>

            {/* Hook Generation Form */}
            <Card sx={{ mb: 4, p: 2 }}>
              <Typography variant="h6" gutterBottom>
                <AutoAwesomeIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                Generate New Hooks
              </Typography>
              <Grid container spacing={2} alignItems="center">
                <Grid size={{ xs: 12, md: 5 }}>
                  <TextField
                    fullWidth
                    label="Enter your niche"
                    placeholder="e.g., crypto tips, fitness motivation, tech reviews"
                    value={hookNiche}
                    onChange={(e) => setHookNiche(e.target.value)}
                    variant="outlined"
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 3 }}>
                  <FormControl fullWidth>
                    <InputLabel>Hook Type (Optional)</InputLabel>
                    <Select
                      value={hookType}
                      label="Hook Type (Optional)"
                      onChange={(e) => setHookType(e.target.value)}
                    >
                      <MenuItem value="">All Types</MenuItem>
                      <MenuItem value="question">Question</MenuItem>
                      <MenuItem value="shock">Shock</MenuItem>
                      <MenuItem value="promise">Promise</MenuItem>
                      <MenuItem value="story">Story</MenuItem>
                      <MenuItem value="list">List</MenuItem>
                      <MenuItem value="how-to">How-To</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12, md: 2 }}>
                  <FormControl fullWidth>
                    <InputLabel>Count</InputLabel>
                    <Select
                      value={hookCount}
                      label="Count"
                      onChange={(e) => setHookCount(e.target.value as number)}
                    >
                      <MenuItem value={5}>5</MenuItem>
                      <MenuItem value={10}>10</MenuItem>
                      <MenuItem value={15}>15</MenuItem>
                      <MenuItem value={20}>20</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12, md: 2 }}>
                  <Button
                    fullWidth
                    variant="contained"
                    size="large"
                    startIcon={<AutoAwesomeIcon />}
                    onClick={handleGenerateHooks}
                    disabled={generatingHooks}
                    sx={{ height: '56px' }}
                  >
                    {generatingHooks ? 'Generating...' : 'Generate'}
                  </Button>
                </Grid>
              </Grid>
              {generatingHooks && <LinearProgress sx={{ mt: 2 }} />}
            </Card>

            {/* Hook Type Filter Chips */}
            <Box sx={{ mb: 3, display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'center' }}>
              <Chip 
                label="All" 
                clickable 
                color={!hookType ? 'primary' : 'default'}
                onClick={() => setHookType('')}
              />
              <Chip 
                label="Question" 
                clickable 
                color={hookType === 'question' ? 'info' : 'default'}
                onClick={() => setHookType(hookType === 'question' ? '' : 'question')}
              />
              <Chip 
                label="Shock" 
                clickable 
                color={hookType === 'shock' ? 'error' : 'default'}
                onClick={() => setHookType(hookType === 'shock' ? '' : 'shock')}
              />
              <Chip 
                label="Promise" 
                clickable 
                color={hookType === 'promise' ? 'success' : 'default'}
                onClick={() => setHookType(hookType === 'promise' ? '' : 'promise')}
              />
              <Chip 
                label="Story" 
                clickable 
                color={hookType === 'story' ? 'warning' : 'default'}
                onClick={() => setHookType(hookType === 'story' ? '' : 'story')}
              />
              <Chip 
                label="List" 
                clickable 
                color={hookType === 'list' ? 'secondary' : 'default'}
                onClick={() => setHookType(hookType === 'list' ? '' : 'list')}
              />
              <Chip 
                label="How-To" 
                clickable 
                color={hookType === 'how-to' ? 'primary' : 'default'}
                onClick={() => setHookType(hookType === 'how-to' ? '' : 'how-to')}
              />
            </Box>

            {/* Hooks Display */}
            {hooksLoading || nicheHooksLoading || topHooksLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <CircularProgress />
              </Box>
            ) : displayHooks.length === 0 ? (
              <Alert severity="info">
                No hooks generated yet. Enter a niche above and click Generate to create viral hooks!
              </Alert>
            ) : (
              <Grid container spacing={3}>
                {displayHooks.map((hook: Hook) => (
                  <Grid size={{ xs: 12, md: 6 }} key={hook.id}>
                    <Card
                      sx={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        transition: 'transform 0.2s',
                        borderLeft: '4px solid',
                        borderLeftColor: getViralScoreColor(hook.viralPotential),
                        '&:hover': {
                          transform: 'scale(1.01)',
                        },
                      }}
                    >
                      <CardContent sx={{ flexGrow: 1 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                          <Chip
                            label={hook.type || hook.category}
                            size="small"
                            color={getHookTypeColor(hook.type || hook.category) as any}
                            variant="outlined"
                          />
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <WhatshotIcon sx={{ color: getViralScoreColor(hook.viralPotential), fontSize: 20 }} />
                            <Typography 
                              variant="body2" 
                              sx={{ 
                                fontWeight: 'bold',
                                color: getViralScoreColor(hook.viralPotential)
                              }}
                            >
                              {hook.viralPotential}/10
                            </Typography>
                          </Box>
                        </Box>
                        
                        <Typography variant="h6" sx={{ mb: 2, fontWeight: 500 }}>
                          "{hook.text}"
                        </Typography>
                        
                        {hook.niche && (
                          <Chip 
                            label={hook.niche} 
                            size="small" 
                            variant="outlined"
                            sx={{ mr: 1 }}
                          />
                        )}
                        {hook.views > 0 && (
                          <Chip 
                            label={`${hook.views.toLocaleString()} views`} 
                            size="small" 
                            variant="outlined"
                          />
                        )}
                      </CardContent>
                      <CardActions sx={{ justifyContent: 'flex-end', gap: 1 }}>
                        <Tooltip title="Copy hook">
                          <IconButton 
                            size="small"
                            onClick={() => handleCopyHook(hook.text)}
                          >
                            <ContentCopyIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title={savedHooks.includes(hook.id) ? "Unsave" : "Save hook"}>
                          <IconButton 
                            size="small"
                            onClick={() => handleSaveHook(hook.id)}
                            color={savedHooks.includes(hook.id) ? 'error' : 'default'}
                          >
                            {savedHooks.includes(hook.id) ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                          </IconButton>
                        </Tooltip>
                      </CardActions>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}

            {savedHooks.length > 0 && (
              <Box sx={{ mt: 4 }}>
                <Typography variant="h5" gutterBottom>
                  ❤️ Saved Hooks ({savedHooks.length})
                </Typography>
                <Alert severity="success">
                  You have {savedHooks.length} saved hooks! (Saved hooks feature coming soon)
                </Alert>
              </Box>
            )}
          </>
        )}
      </Container>
    </Box>
  );
}
