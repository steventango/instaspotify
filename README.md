# instaplaylist 🎵

`instaplaylist` is a lightweight tool to extract music metadata (Song Title and Artist) from an Instagram profile. The results are formatted for easy import into music services like Spotify via tools such as [TuneMyMusic](https://www.tunemymusic.com/transfer).

## How to Use

To bypass Instagram's automated bot detection, this tool uses a simple JavaScript script that runs directly in your browser console using your active, authenticated session.

### Steps

1. **Get the Script**: Copy the contents of [`instaplaylist.js`](./instaplaylist.js).
2. **Navigate to Instagram**: Open the target Instagram profile in your browser (e.g., `https://www.instagram.com/zuhazana/`).
3. **Open Developer Console**:
   - Press `F12` OR
   - Right-click anywhere on the page and select **Inspect**, then click the **Console** tab.
4. **Run the Script**:
   - Paste the code into the console and press **Enter**.
   - The script will begin checking the latest posts (default limit: 30) for music metadata.
5. **Copy the Results**:
   - Once extraction is complete, the found music will be logged in a list format (e.g., `Artist - Song Title`).
   - Copy this list and use a service like [TuneMyMusic](https://www.tunemymusic.com/transfer) to import it into music services like Spotify.
