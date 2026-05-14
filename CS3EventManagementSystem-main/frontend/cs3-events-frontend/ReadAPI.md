The dashboard uses mock data instead of fetching from the API. Refresh the page to see the stats and sample ongoing events. If you add a backend later, revert the useEffect to call dashboard.getStats().

To integrate a real API backend later:
1. **Revert the App.jsx changes** back to:
   ```jsx
   const [page, setPage] = useState("login");
   const [user, setUser] = useState(null);
   const [isAuth, setIsAuth] = useState(false);
   
2. **The LoginPage** already has API integration:
   - It calls `auth.login(email, password)` from `src/utils/api.js`
   - You just need to set `VITE_API_URL` in your `.env` file to your backend URL

3. **Other API calls** (dashboard, events, etc.) are already set up in `src/utils/api.js`:
   - `dashboard.getStats()` 
   - `events.list()`
   - etc.

Just replace the mock data with real API calls when your backend is ready.