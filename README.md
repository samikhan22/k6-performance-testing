# 🚀 k6 Performance Testing Suite

Comprehensive performance testing suite using k6 for API endpoints with load, stress, and soak testing scenarios.

## 🎯 Test Scenarios

### Web API (rides-planning-performance.js)
- **Load Test**: 1 → 20 VUs over 1m, hold 2m, ramp down 30s
- **Stress Test**: 1 → 100 VUs over 2m, hold 1m  
- **Soak Test**: 5 VUs steady for 30m

### Mobile API (mobile-rides-planning-performance.js)
- **Load Test**: 1 → 5 VUs over 1m, hold 2m, ramp down 30s
- **Stress Test**: 1 → 50 VUs over 2m, hold 1m
- **High Load Test**: 1 → 100 VUs over 2m, hold 1m

## 🚀 Quick Start

```bash
# Clone and setup
git clone <your-repo-url>
cd k6-tests/automationexercise

# Run Web API test
k6 run -e AUTH_TOKEN="your-web-jwt-token" rides-planning-performance.js

# Run Mobile API test
k6 run -e AUTH_TOKEN="your-mobile-jwt-token" mobile-rides-planning-performance.js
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
- `FILTER`, `VEHICLE_TYPE`: Mobile API specific parameters

## 📈 Recent Results

### Web API
**Load Test (20 VUs)**: ✅ 559ms p95, 100% success
**Stress Test (100 VUs)**: ⚠️ 1,603ms p95, 100% success

### Mobile API
**Load Test (5 VUs)**: Coming soon...
**Stress Test (50 VUs)**: Coming soon...
**High Load Test (100 VUs)**: Coming soon...

## 📁 Files

- `rides-planning-performance.js`: Web API test script
- `mobile-rides-planning-performance.js`: Mobile API test script
- `run-mobile-tests.md`: Mobile API testing guide
- `README.md`: Detailed usage instructions
- `results/`: Test output directory

## 🔗 API Endpoints

### Web API
- **URL**: `/api/rides/planning/`
- **Parameters**: `page`, `limit`, `searchText`

### Mobile API
- **URL**: `/api/rides/planning`
- **Parameters**: `page`, `limit`, `searchText`, `filterText`, `vehicleType`

---

**Note**: Run tests against staging environments only!
