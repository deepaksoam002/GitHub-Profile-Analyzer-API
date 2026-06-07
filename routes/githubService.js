const axios = require('axios');
require('dotenv').config();

const githubService = {
  fetchProfileData: async (username) => {
    // Use token if available to prevent GitHub rate limits
    const headers = process.env.GITHUB_TOKEN 
      ? { Authorization: `token ${process.env.GITHUB_TOKEN}` } 
      : {};

    // 1. Fetch main profile
    const userResponse = await axios.get(`https://api.github.com/users/${username}`, { headers });
    const userData = userResponse.data;

    // 2. Fetch up to 100 repositories
    const reposResponse = await axios.get(`https://api.github.com/users/${username}/repos?per_page=100`, { headers });
    const repos = reposResponse.data;

    // 3. Calculate Insights
    let totalStars = 0;
    let totalForks = 0;
    const languageMap = {};

    repos.forEach(repo => {
      totalStars += repo.stargazers_count;
      totalForks += repo.forks_count;
      
      if (repo.language) {
        languageMap[repo.language] = (languageMap[repo.language] || 0) + 1;
      }
    });

    const createdDate = new Date(userData.created_at);
    const currentDate = new Date();
    const accountAgeYears = ((currentDate - createdDate) / (1000 * 60 * 60 * 24 * 365.25)).toFixed(2);

    return {
      profile: {
        username: userData.login,
        name: userData.name || userData.login,
        bio: userData.bio || '',
        public_repos: userData.public_repos,
        followers: userData.followers,
        following: userData.following,
        total_stars: totalStars,
        total_forks: totalForks,
        account_age_years: parseFloat(accountAgeYears)
      },
      languages: languageMap
    };
  }
};

module.exports = githubService;