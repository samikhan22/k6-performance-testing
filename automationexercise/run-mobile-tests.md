# Mobile API Performance Testing Guide

## Test Scenarios

### 1. Load Test (5 VUs)
```bash
# Run with 5 VUs
k6 run -e AUTH_TOKEN="your-mobile-jwt-token" mobile-rides-planning-performance.js
```

### 2. Stress Test (50 VUs)
Edit `mobile-rides-planning-performance.js` and uncomment the stress test:
```javascript
// Comment out load_test and uncomment stress_test
scenarios: {
  stress_test: {
    executor: 'ramping-vus',
    startVUs: 1,
    stages: [
      { duration: '2m', target: 50 }, // Ramp up to 50 VUs
      { duration: '1m', target: 50 }, // Hold at 50 VUs
      { duration: '30s', target: 0 }, // Ramp down to 0 VUs
    ],
    gracefulRampDown: '30s',
  },
},
```

Then run:
```bash
k6 run -e AUTH_TOKEN="your-mobile-jwt-token" mobile-rides-planning-performance.js
```

### 3. High Load Test (100 VUs)
Edit `mobile-rides-planning-performance.js` and uncomment the high load test:
```javascript
// Comment out load_test and uncomment high_load_test
scenarios: {
  high_load_test: {
    executor: 'ramping-vus',
    startVUs: 1,
    stages: [
      { duration: '2m', target: 100 }, // Ramp up to 100 VUs
      { duration: '1m', target: 100 }, // Hold at 100 VUs
      { duration: '30s', target: 0 },  // Ramp down to 0 VUs
    ],
    gracefulRampDown: '30s',
  },
},
```

Then run:
```bash
k6 run -e AUTH_TOKEN="your-mobile-jwt-token" mobile-rides-planning-performance.js
```

## Mobile API Endpoint Details

- **URL**: `https://api.dev.mobiodispatch.com/api/rides/planning`
- **Parameters**: 
  - `limit=10`
  - `page=1`
  - `searchText=`
  - `filterText=allbooking`
  - `vehicleType=STANDARD,ELECTRIC,EXECUTIVE,CARRIER,LUXURY,EXE_CARRIER,LARGE_CARRIER,MINI_BUS,ELECTRIC_LUXURY,ELECTRIC_PEOPLE_CARRIER,ELECTRIC_EXE_PEOPLE_CARRIER,ELECTRIC_LARGE_PEOPLE_CARRIER`

## Performance Thresholds

- 95th percentile response time: < 800ms
- Failure rate: < 1%
- Check success rate: > 99%

## Test Sequence

1. **Start with 5 VUs** - Establish baseline performance
2. **Move to 50 VUs** - Test moderate stress
3. **Finally 100 VUs** - Test high load capacity

## Results Location

Test results will be saved to:
- `results/mobile-rides-planning-{timestamp}.json`
