
# PCAP Analyzer Web App

This project is a full-stack web application designed to analyze PCAP (Packet Capture) files. Users can upload `.pcap` files through the frontend, which are then processed using a Python script on the backend. The analyzed data is returned and visualized interactively.

---

## 🧠 Features

- Upload `.pcap` files via a web interface
- Process files using a Python script (`analyze.py`)
- Extract network traffic insights from PCAP
- Display the results in a React-based visualizer (`PCAPVisualizer.jsx`)

---

## 🛠️ Tech Stack

**Frontend**
- React.js – Used to build the frontend components
- PCAPVisualizer.jsx – A main React component that handles file upload and shows results
- Axios – Sends requests to the backend (e.g., to upload .pcap files)
- Recharts.js – Used to show graphs and charts from the analyzed data
- JavaScript + JSX – For writing UI logic and structure

**Backend**
- Node.js & Express.js
- Multer for file uploads
- Python (for PCAP analysis via `analyze.py`)

---

## 🚀 Getting Started

### 1️⃣ Backend Setup

```bash
cd backend
npm install
```

> Make sure Python is installed and accessible via CLI.

### 2️⃣ Run the Server

```bash
node server.js
```

By default, the server runs on `http://localhost:3001`.

---

### 3️⃣ Frontend Usage

The frontend is a single component file `PCAPVisualizer.jsx`. You can integrate it into your React app.

#### Example (in `App.jsx`):
```jsx
import PCAPVisualizer from './PCAPVisualizer';

function App() {
  return (
    <div>
      <h1>PCAP Analyzer</h1>
      <PCAPVisualizer />
    </div>
  );
}

export default App;
```

---

## ⚠️ Requirements

- Node.js v14+ and npm
- Python 3.x
- React (if not already included in your project)

---

## 🧪 Sample Request 

- **POST** to `http://localhost:3001/api/upload`
- Body → `form-data`
  - Key: `file`, Type: File, Value: `<your_file.pcap>`

---

## 📌 Notes

- Ensure Python and the required Python libraries (like `scapy`) are installed for `analyze.py`.
- If you're running this in development, make sure to handle CORS if frontend and backend run on different ports.

