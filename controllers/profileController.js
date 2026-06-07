const db = require('../config/db');
const githubService = require('../routes/githubService');

exports.analyzeProfile = async (req, res) => {
  const { username } = req.params;
  if (!username) return res.status(400).json({ error: 'Username is required' });

  try {
    // 1. Get data from GitHub
    const { profile, languages } = await githubService.fetchProfileData(username);

    // 2. Save/Update core profile in MySQL
    const profileQuery = `
      INSERT INTO profiles (username, name, bio, public_repos, followers, following, total_stars, total_forks, account_age_years)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE 
        name = VALUES(name), bio = VALUES(bio), public_repos = VALUES(public_repos),
        followers = VALUES(followers), following = VALUES(following), total_stars = VALUES(total_stars),
        total_forks = VALUES(total_forks), account_age_years = VALUES(account_age_years);
    `;
    
    await db.execute(profileQuery, [
      profile.username, profile.name, profile.bio, profile.public_repos,
      profile.followers, profile.following, profile.total_stars, profile.total_forks, profile.account_age_years
    ]);

    // 3. Clear old languages and insert the newly calculated ones
    await db.execute('DELETE FROM profile_languages WHERE username = ?', [profile.username]);
    
    for (const [lang, count] of Object.entries(languages)) {
      await db.execute('INSERT INTO profile_languages (username, language, repo_count) VALUES (?, ?, ?)', [profile.username, lang, count]);
    }

    res.status(200).json({ message: 'Profile analyzed successfully', data: { ...profile, languages } });
  } catch (error) {
    console.error(error);
    res.status(error.response?.status || 500).json({ error: error.message });
  }
};

exports.getAllProfiles = async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM profiles ORDER BY analyzed_at DESC');
    res.status(200).json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getSingleProfile = async (req, res) => {
  const { username } = req.params;
  try {
    const [profileRows] = await db.execute('SELECT * FROM profiles WHERE username = ?', [username]);
    if (profileRows.length === 0) return res.status(404).json({ error: 'Profile not found in database' });

    const [langRows] = await db.execute('SELECT language, repo_count FROM profile_languages WHERE username = ?', [username]);
    
    res.status(200).json({
      ...profileRows[0],
      languages: langRows
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};