import React, { useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const chartColors = ['#0088FE', '#00C49F', '#FFBB28', '#FF4444'];

const PCAPVisualizer = () => {
  const [activeTab, setActiveTab] = useState('upload');
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [analysisData, setAnalysisData] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true); // Sidebar toggle

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    
    for (const file of files) {
      const newFile = {
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        status: 'processing',
        id: Date.now() + Math.random()
      };
      
      setUploadedFiles(prev => [...prev, newFile]);
      setIsAnalyzing(true);

      const formData = new FormData();
      formData.append('file', file);

      try {
        const response = await fetch('http://localhost:3001/api/analyze', {
          method: 'POST',
          body: formData
        });

        if (!response.ok) throw new Error('Upload failed');
        const data = await response.json();

        setUploadedFiles(prev => 
          prev.map(f => f.id === newFile.id ? { ...f, status: 'completed' } : f)
        );

        setAnalysisData(data);
        setActiveTab('dashboard');
        
      } catch (error) {
        console.error('Upload error:', error);
        setUploadedFiles(prev => 
          prev.map(f => f.id === newFile.id ? { ...f, status: 'failed' } : f)
        );
      } finally {
        setIsAnalyzing(false);
      }
    }
  };

  const formatPortData = (ports) => {
    if (!ports) return [];
    const portNames = {
      80: 'HTTP', 443: 'HTTPS', 53: 'DNS', 22: 'SSH', 21: 'FTP',
      23: 'Telnet', 25: 'SMTP', 3389: 'RDP', 445: 'SMB', 8080: 'HTTP-Alt'
    };
    return Object.entries(ports)
      .map(([port, count]) => ({
        port: `${port} (${portNames[port] || 'Unknown'})`,
        value: count
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  };

  const formatProtocolData = (protocols) => {
    if (!protocols) return [];
    const total = Object.values(protocols).reduce((sum, count) => sum + count, 0);
    return Object.entries(protocols).map(([protocol, count]) => [
      protocol,
      Math.round((count / total) * 100),
      count.toLocaleString()
    ]);
  };

  const getTopIPs = (ipData) => {
    if (!ipData) return [];
    return Object.entries(ipData)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([ip, count]) => [ip, count]);
  };

  const generateAlerts = (data) => {
    if (!data) return [];
    const alerts = [];

    if (data.alerts && data.alerts.length > 0) {
      data.alerts.forEach(alert => {
        alerts.push({
          text: `🚨 ${alert.type}: ${alert.ip} (${alert.count} packets)`,
          severity: alert.severity,
          color: alert.severity === 'high' ? 'red' : alert.severity === 'medium' ? 'yellow' : 'green'
        });
      });
    }

    if (alerts.length === 0) {
      alerts.push({
        text: '✅ No security issues detected in current analysis',
        severity: 'low',
        color: 'green'
      });
    }

    return alerts;
  };

  const renderSidebar = () => (
    <div className="w-60 p-5 bg-blue-600 text-white">
      <h2 className="text-xl font-bold mb-10">📊 PCAP Visualizer</h2>
      {['dashboard', 'upload'].map((tab) => (
        <button
          key={tab}
          onClick={() => setActiveTab(tab)}
          className={`block w-full p-3 mb-2 text-left rounded transition-colors ${
            activeTab === tab 
              ? 'bg-blue-800 text-white' 
              : 'hover:bg-blue-700'
          }`}
        >
          {tab === 'dashboard' ? '📈 Dashboard' : '📁 Upload Files'}
        </button>
      ))}
    </div>
  );

  const renderUploadTab = () => (
    <div className="space-y-8">
      <div className="border-2 border-dashed border-gray-300 rounded-lg bg-white p-12 text-center">
        <div className="text-5xl mb-4">📤</div>
        <p className="text-xl font-semibold mb-2">Drop your PCAP files here</p>
        <p className="text-gray-500 text-sm mb-6">or click to browse and select files</p>
        <button
          className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          onClick={() => document.getElementById('fileInput').click()}
        >
          Choose Files
        </button>
        <input
          id="fileInput"
          type="file"
          accept=".pcap,.pcapng"
          multiple
          className="hidden"
          onChange={handleFileUpload}
        />
        <p className="text-gray-400 text-xs mt-4">Maximum file size: 500MB per file</p>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm">
        <h3 className="text-lg font-semibold mb-4">Uploaded Files</h3>
        {uploadedFiles.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No files uploaded yet</p>
        ) : (
          <div className="space-y-3">
            {uploadedFiles.map((file, i) => (
              <div key={i} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">📄</span>
                  <div>
                    <div className="font-medium">{file.name}</div>
                    <div className="text-sm text-gray-500">{file.size}</div>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  file.status === 'completed' 
                    ? 'bg-green-100 text-green-800' 
                    : file.status === 'failed'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {file.status.charAt(0).toUpperCase() + file.status.slice(1)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderDashboardTab = () => {
    if (!analysisData) {
      return (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">📊</div>
          <h2 className="text-2xl font-semibold mb-2">No Analysis Data Available</h2>
          <p className="text-gray-500 mb-6">Upload a PCAP file to view network analysis</p>
          <button
            onClick={() => setActiveTab('upload')}
            className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            Upload PCAP File
          </button>
        </div>
      );
    }

    const metricsData = [
      ['Total Packets', analysisData.total_packets?.toLocaleString() || '0'],
      ['Unique IP Addresses', analysisData.unique_ips?.length || '0'],
      ['Suspicious Activity', analysisData.alerts?.length || '0'],
      ['Different Protocols', Object.keys(analysisData.protocols || {}).length]
    ];

    const protocolData = formatProtocolData(analysisData.protocols);
    const portData = formatPortData(analysisData.ports);
    const topSourceIPs = getTopIPs(analysisData.source_ips);
    const topDestinationIPs = getTopIPs(analysisData.destination_ips);
    const alerts = generateAlerts(analysisData);

    return (
      <div className="space-y-8">
        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {metricsData.map(([title, value], i) => (
            <div key={i} className="bg-white p-6 rounded-lg shadow-sm">
              <p className="text-sm text-gray-500 mb-2">{title}</p>
              <h2 className="text-2xl font-bold">{value}</h2>
            </div>
          ))}
        </div>

        {/* Protocols and Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold mb-1">Protocol Distribution</h3>
            <p className="text-sm text-gray-500 mb-6">Network traffic by protocol type</p>
            <div className="space-y-4">
              {protocolData.map(([label, percent, count], i) => (
                <div key={i} className="flex items-center space-x-3">
                  <div className="w-12 text-sm font-medium">{label}</div>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-gray-800 h-2 rounded-full"
                      style={{ width: `${percent}%` }}
                    ></div>
                  </div>
                  <div className="w-20 text-sm text-gray-600 text-right">{count}</div>
                  <div className="bg-gray-200 text-gray-800 text-xs font-semibold px-2 py-1 rounded-full">
                    {percent}%
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold mb-1">Recent Alerts</h3>
            <p className="text-sm text-gray-500 mb-6">Latest security and network alerts</p>
            <div className="space-y-3">
              {alerts.map((alert, i) => (
                <div key={i} className={`p-3 rounded-lg flex items-center justify-between ${
                  alert.color === 'yellow' ? 'bg-yellow-50' :
                  alert.color === 'red' ? 'bg-red-50' : 'bg-green-50'
                }`}>
                  <span className="text-sm">{alert.text}</span>
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                    alert.severity === 'high' ? 'bg-red-200 text-red-800' :
                    alert.severity === 'medium' ? 'bg-yellow-200 text-yellow-800' :
                    'bg-green-200 text-green-800'
                  }`}>
                    {alert.severity.charAt(0).toUpperCase() + alert.severity.slice(1)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold mb-4">Port Distribution</h3>
            {portData.length > 0 ? (
              <>
                <div className="relative h-64">
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={portData}
                        dataKey="value"
                        nameKey="port"
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        labelLine={false}
                      >
                        {portData.map((entry, i) => (
                          <Cell key={i} fill={chartColors[i % chartColors.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                    <div className="text-sm text-gray-600">Total</div>
                    <div className="text-lg font-bold">
                      {portData.reduce((sum, p) => sum + p.value, 0)}
                    </div>
                  </div>
                </div>
                <ul className="mt-4 space-y-2">
                  {portData.map((entry, i) => (
                    <li key={i} className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-2">
                        <span className="w-3 h-3 rounded" style={{ backgroundColor: chartColors[i % chartColors.length] }}></span>
                        <span>{entry.port}</span>
                      </div>
                      <span className="font-semibold">{entry.value}</span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <div className="text-center py-8 text-gray-500">No port data available</div>
            )}
          </div>
        </div>

        {/* Top IPs */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold mb-1">Top Source IPs</h3>
            <p className="text-sm text-gray-500 mb-6">Most active source addresses</p>
            <ul className="space-y-3">
              {topSourceIPs.map(([ip, count], i) => (
                <li key={i} className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span className="font-mono text-sm">{ip}</span>
                  <span className="bg-green-100 text-green-800 text-xs font-semibold px-2 py-1 rounded">
                    {count}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold mb-1">Top Destination IPs</h3>
            <p className="text-sm text-gray-500 mb-6">Most targeted addresses</p>
            <ul className="space-y-3">
              {topDestinationIPs.map(([ip, count], i) => (
                <li key={i} className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span className="font-mono text-sm">{ip}</span>
                  <span className="bg-orange-100 text-orange-800 text-xs font-semibold px-2 py-1 rounded">
                    {count}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-gray-50 relative">
      {isSidebarOpen && renderSidebar()}
      <div className="flex-1 p-8 overflow-y-auto">
        {activeTab === 'upload' ? renderUploadTab() : renderDashboardTab()}
      </div>
      <button
        className="absolute bottom-4 left-4 z-50 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg shadow-lg transition-all"
        onClick={() => setIsSidebarOpen(prev => !prev)}
      >
        {isSidebarOpen ? 'Hide Sidebar' : 'Show Sidebar'}
      </button>
    </div>
  );
};

export default PCAPVisualizer;
