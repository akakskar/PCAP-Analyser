import sys
import json
from scapy.all import rdpcap, IP, TCP, UDP, DNS, ICMP
from collections import Counter, defaultdict

file_path = sys.argv[1]
packets = rdpcap(file_path)

stats = {
    'total_packets': len(packets),
    'unique_ips': set(),
    'source_ips': Counter(),
    'destination_ips': Counter(),
    'protocols': Counter(),
    'ports': Counter(),
    'alerts': []
}

for pkt in packets:
    if IP in pkt:
        src = pkt[IP].src
        dst = pkt[IP].dst
        proto = pkt[IP].proto

        stats['unique_ips'].update([src, dst])
        stats['source_ips'][src] += 1
        stats['destination_ips'][dst] += 1

        if TCP in pkt:
            stats['protocols']['TCP'] += 1
            stats['ports'][pkt[TCP].dport] += 1
        elif UDP in pkt:
            stats['protocols']['UDP'] += 1
            stats['ports'][pkt[UDP].dport] += 1
        elif ICMP in pkt:
            stats['protocols']['ICMP'] += 1
        elif DNS in pkt:
            stats['protocols']['DNS'] += 1

# Basic anomaly detection (e.g., top talkers)
for ip, count in stats['source_ips'].items():
    if count > (0.1 * stats['total_packets']):
        stats['alerts'].append({
            'ip': ip,
            'type': 'High traffic source',
            'severity': 'high',
            'count': count
        })

# Convert sets to lists for JSON
stats['unique_ips'] = list(stats['unique_ips'])

# Convert Counter to dict
for key in ['source_ips', 'destination_ips', 'protocols', 'ports']:
    stats[key] = dict(stats[key])

print(json.dumps(stats))