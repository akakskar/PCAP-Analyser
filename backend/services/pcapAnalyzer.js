import { execFile } from 'child_process';
import path from 'path';

export const analyzePCAP = (filePath) => {
  return new Promise((resolve, reject) => {
    execFile('python3', ['analyze.py', filePath], { cwd: process.cwd() }, (err, stdout, stderr) => {
      if (err) {
        reject(stderr || err.message);
      } else {
        try {
          const result = JSON.parse(stdout);
          resolve(result);
        } catch (parseError) {
          reject('Failed to parse Python output');
        }
      }
    });
  });
};