# 🚀 k6 Performance Testing Suite

Comprehensive performance testing suite using k6 for API endpoints with load, stress, and soak testing scenarios.

## 🎯 Test Scenarios

- **Load Test**: 1 → 20 VUs over 1m, hold 2m, ramp down 30s
- **Stress Test**: 1 → 100 VUs over 2m, hold 1m  
- **Soak Test**: 5 VUs steady for 30m

## 🚀 Quick Start

```bash
# Clone and setup
git clone <your-repo-url>
cd k6-tests/automationexercise

# Run with your JWT token
k6 run -e AUTH_TOKEN="your-jwt-token" rides-planning-performance.js
```

## 📊 Performance Thresholds

- 95th percentile response time: < 800ms
- Failure rate: < 1%
- Check success rate: > 99%

## 🔧 Configuration

Set environment variables:
- `BASE_URL`: API base URL
- `AUTH_TOKEN`: JWT authentication token
- `PAGE`, `LIMIT`, `SEARCH`: API parameters

## 📈 Recent Results

**Load Test (20 VUs)**: ✅ 559ms p95, 100% success
**Stress Test (100 VUs)**: ⚠️ 1,603ms p95, 100% success

## 📁 Files

- `rides-planning-performance.js`: Main test script
- `README.md`: Detailed usage instructions
- `results/`: Test output directory

---

**Note**: Run tests against staging environments only!
