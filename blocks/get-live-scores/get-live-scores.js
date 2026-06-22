// Sample data for standalone/preview mode.
// In production, data comes dynamically from bridge.toolResult.
const SAMPLE_DATA = [
  {
    league: "Premier League",
    matches: [
      { home_team: "Arsenal", away_team: "Chelsea", score: "2-1", kick_off_time: "15:00", status: "live" },
      { home_team: "Liverpool", away_team: "Man United", score: "3-2", kick_off_time: "17:30", status: "finished" },
      { home_team: "Man City", away_team: "Tottenham", score: "-", kick_off_time: "20:00", status: "scheduled" }
    ]
  },
  {
    league: "La Liga",
    matches: [
      { home_team: "Barcelona", away_team: "Real Madrid", score: "1-1", kick_off_time: "18:00", status: "live" },
      { home_team: "Atletico", away_team: "Sevilla", score: "2-0", kick_off_time: "16:00", status: "finished" }
    ]
  }
];

const PALETTE = ['#109e49'];

export default async function decorate(block, bridge) {
  let leagues;

  if (bridge) {
    bridge.applyHostStyles();
    const isPreview = bridge.hostContext?.preview === true;
    if (isPreview) {
      leagues = SAMPLE_DATA;
    } else {
      // structuredContent.scores — bare array outputSchema; key derived from actionName "get_live_scores"
      const _result = await bridge.toolResult;
      const structuredContent = _result?.structuredContent || _result;
      leagues = structuredContent?.scores || [];
    }
    bridge.reportSize(block.offsetWidth, block.offsetHeight);
    let resizeTimer;
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => bridge.reportSize(block.offsetWidth, block.offsetHeight), 150);
    });
    ro.observe(block);
  } else {
    leagues = SAMPLE_DATA;
  }

  block.textContent = '';
  renderScores(block, leagues, bridge);
}

function renderScores(block, leagues, bridge) {
  const container = document.createElement('div');
  container.className = 'scores-container';

  leagues.forEach(leagueData => {
    const section = document.createElement('div');
    section.className = 'league-section';

    const header = document.createElement('h3');
    header.className = 'league-header';
    header.textContent = leagueData.league;
    section.appendChild(header);

    const matchList = document.createElement('div');
    matchList.className = 'match-list';

    leagueData.matches.forEach(match => {
      const row = document.createElement('div');
      row.className = 'match-row';
      if (match.status === 'live') {
        row.classList.add('live');
      }

      const homeTeam = document.createElement('div');
      homeTeam.className = 'team home-team';
      homeTeam.textContent = match.home_team;
      row.appendChild(homeTeam);

      const scoreBox = document.createElement('div');
      scoreBox.className = 'score-box';
      if (match.status === 'live') {
        const liveIndicator = document.createElement('span');
        liveIndicator.className = 'live-indicator';
        liveIndicator.textContent = 'LIVE';
        scoreBox.appendChild(liveIndicator);
      }
      const scoreText = document.createElement('span');
      scoreText.className = 'score-text';
      scoreText.textContent = match.score !== '-' ? match.score : match.kick_off_time;
      scoreBox.appendChild(scoreText);
      row.appendChild(scoreBox);

      const awayTeam = document.createElement('div');
      awayTeam.className = 'team away-team';
      awayTeam.textContent = match.away_team;
      row.appendChild(awayTeam);

      matchList.appendChild(row);
    });

    section.appendChild(matchList);
    container.appendChild(section);
  });

  const ctaButton = document.createElement('button');
  ctaButton.className = 'cta-button';
  ctaButton.textContent = 'View All Matches';
  if (bridge) {
    ctaButton.addEventListener('click', () => {
      bridge.sendMessage('Show me all football matches');
    });
  }
  container.appendChild(ctaButton);

  block.appendChild(container);
}