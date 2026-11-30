import { AccessToken } from 'livekit-server-sdk';

export default async function handler(req, res) {
  try {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') return res.status(200).end();

    const room = req.query.room;
    const username = req.query.username;
    if (!room || !username) {
      return res.status(400).json({ error: 'room and username required' });
    }

    if (!process.env.LIVEKIT_API_KEY || !process.env.LIVEKIT_API_SECRET || !process.env.LIVEKIT_URL) {
      return res.status(500).json({ error: 'Missing env vars on Vercel' });
    }

    const at = new AccessToken(
      process.env.LIVEKIT_API_KEY,
      process.env.LIVEKIT_API_SECRET,
      { identity: username, name: username }
    );
    at.addGrant({ roomJoin: true, room: room, canPublish: true, canSubscribe: true });

    const token = await at.toJwt();
    return res.status(200).json({ token, url: process.env.LIVEKIT_URL });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
