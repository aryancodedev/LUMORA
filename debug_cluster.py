import sys
from pathlib import Path
sys.path.insert(0, str(Path('alert_engine').resolve()))
import numpy as np
from datetime import datetime, timedelta
from core.clusterer import cluster_alerts
from core.fusion import compute_fusion_matrix
from models.alert import Alert

base_time = datetime(2024, 1, 1, 12, 0, 0)
alerts = [
    Alert(timestamp=base_time, severity='critical', service='APP', host='R04-M1-N4-I:J18-U11', message='application failed on node'),
    Alert(timestamp=base_time + timedelta(seconds=30), severity='critical', service='APP', host='R04-M1-N4-I:J18-U11', message='application failed on node'),
]
emb = np.ones((2, 4), dtype=float)
mat = compute_fusion_matrix(alerts, emb, {'temporal': 0.35, 'semantic': 0.45, 'topological': 0.20})
print(mat)
print(cluster_alerts(mat, min_cluster_size=2, min_samples=1))
