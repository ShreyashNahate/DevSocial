require("dotenv").config();

const newsController = {
    topheadlines : async (req, res) => {
        try {
          const NEWS_API_URL = `https://newsapi.org/v2/top-headlines?country=us&category=technology&apiKey=${process.env.API_KEY}`;
          const response = await fetch(NEWS_API_URL);
          const data = await response.json();
      
          if (data.status === 'ok') {
            // Send only articles array to frontend
            res.json(data.articles);
          } else {
            res.status(500).json({ error: 'Failed to fetch news' });
          }
        } catch (error) {
          res.status(500).json({ error: error.message });
        }
      },
    
      newsData: async (req, res) => {
        try {
          const { category = 'technology' } = req.query;
      
          const validCategories = [
            'business',
            'entertainment',
            'general',
            'health',
            'science',
            'sports',
            'technology'
          ];
      
          // If it's not 'all' and not valid, reject
          if (category !== 'all' && !validCategories.includes(category)) {
            return res.status(400).json({ error: 'Invalid news category' });
          }
      
          // Base URL with common params
          let url = `${process.env.BASE_URL}?country=us&pageSize=50&apiKey=${process.env.API_KEY}`;
      
          // Only add category if it's not 'all'
          if (category !== 'all') {
            url += `&category=${category}`;
          }
      
          const response = await fetch(url);
          const data = await response.json();
      
          if (data.status === 'ok') {
            res.status(200).json(data); // or `data.articles` if needed
          } else {
            res.status(502).json({ error: 'Failed to fetch news' });
          }
      
        } catch (error) {
          res.status(500).json({ error: error.message });
        }
      }
      
}

module.exports = newsController;