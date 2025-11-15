// controllers/pcapController.js
import { exec } from 'child_process';

export const handleUploadAndAnalyze = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const filePath = req.file.path;

  exec(`python analyze.py "${filePath}"`, (err, stdout, stderr) => {
    if (err) {
      console.error(stderr);
      return res.status(500).json({ error: 'Failed to analyze PCAP file' });
    }

    try {
      const result = JSON.parse(stdout);
      res.json(result);
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Invalid JSON from Python script' });
    }
  });
};
