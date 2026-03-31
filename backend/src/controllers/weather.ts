import { Request, Response } from 'express';
import axios from 'axios';

const generateDynamicAlerts = (current: any) => {
  const alerts = [];
  
  if (current.temp < 5) {
    alerts.push({
      id: 'frost-risk',
      title: 'Frost Warning',
      severity: 'Critical Severity',
      desc: `Incoming cold front at ${current.temp}°C. Frost likely tonight.`,
      icon: 'ac-unit',
      color: '#ef4444',
      bg: 'rgba(239,68,68,0.1)',
      critical: true,
      date: 'Just now'
    });
  }

  if (current.humidity > 80 || current.condition.toLowerCase().includes('rain')) {
    alerts.push({
      id: 'heavy-rain',
      title: 'Heavy Rain / Flood Risk',
      severity: 'High Severity',
      desc: `${current.humidity}% humidity detected. Clear drainage channels.`,
      icon: 'rainy',
      color: '#3b82f6',
      bg: 'rgba(59,130,246,0.1)',
      critical: false,
      date: '1h ago'
    });
  }

  if (current.temp > 32) {
    alerts.push({
      id: 'heat-stress',
      title: 'Heat Stress Alert',
      severity: 'High Severity',
      desc: `Extreme heat (${current.temp}°C). Increase irrigation immediately.`,
      icon: 'wb-sunny',
      color: '#f59e0b',
      bg: 'rgba(245,158,11,0.1)',
      critical: false,
      date: 'Just now'
    });
  }

  return alerts;
};

export const getWeather = async (req: Request, res: Response) => {
  const apiKey = process.env.WEATHER_API_KEY;
  const { lat = '0.5143', lon = '35.2697' } = req.query;

  try {
    // Default current weather for mock if API fails/missing
    let current = {
      temp: 24,
      condition: 'Partly Cloudy',
      humidity: 65,
      windSpeed: 12,
      icon: 'wb-cloudy'
    };

    if (apiKey) {
      try {
        const response = await axios.get(
          `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
        );
        current = {
          temp: Math.round(response.data.main.temp),
          condition: response.data.weather[0].main,
          humidity: response.data.main.humidity,
          windSpeed: response.data.wind.speed,
          icon: response.data.weather[0].icon
        };
      } catch (e: any) {
        console.warn('Weather API failed, falling back to dynamic mock:', e.message);
      }
    }

    const alerts = generateDynamicAlerts(current);
    const forecast = [
      { day: 'Mon', temp: current.temp + 2, condition: 'Sunny' },
      { day: 'Tue', temp: current.temp - 1, condition: 'Rainy' },
      { day: 'Wed', temp: current.temp - 3, condition: 'Stormy' },
      { day: 'Thu', temp: current.temp + 1, condition: 'Cloudy' },
      { day: 'Fri', temp: current.temp + 3, condition: 'Sunny' }
    ];

    res.status(200).json({
      current,
      alerts,
      forecast,
      history: [
        { icon: 'air', title: 'High Wind Gusts', time: 'Yesterday', desc: 'Resolved • 45 km/h recorded' },
        { icon: 'wb-sunny', title: 'Excessive Heat', time: '2 days ago', desc: 'Resolved • Irrigation adjusted' },
      ],
      risk: alerts.some(a => a.critical) ? 'High' : (alerts.length > 0 ? 'Moderate' : 'Low'),
      provider: apiKey ? 'openweathermap' : 'mock'
    });
  } catch (error: any) {
    console.error('Weather Error:', error.message);
    res.status(500).json({ message: 'Error fetching weather data', error: error.message });
  }
};

export const getWeatherAlertDetail = async (req: Request, res: Response) => {
  const { id } = req.params;
  
  if (id === 'frost-risk') {
    return res.json({
      id: 'W-FROST-101',
      title: 'Frost Warning',
      subtitle: 'Freezing temperatures approaching. Latent heat irrigation needed.',
      severity: 'CRITICAL',
      color: '#ef4444',
      bg: 'rgba(239,68,68,0.1)',
      icon: 'ac-unit',
      arrival: '45',
      arrivalUnit: 'mins',
      affectedZone: 'Entire Farm Region',
      accumulation: 'Heavy ground frost',
      actions: [
        { icon: 'ac-unit', title: 'Prepare Frost Covers', priority: 'High', desc: 'Deploy thermal blankets for all sensitive crops immediately.' },
        { icon: 'water-drop', title: 'Activate Irrigation', priority: 'Urgent', desc: 'Run sprinters to create a protective ice layer (latent heat of fusion).' }
      ]
    });
  }

  if (id === 'heavy-rain') {
    return res.json({
      id: 'W-RAIN-202',
      title: 'Heavy Rain Alert',
      subtitle: 'Substantial rainfall expected within the hour.',
      severity: 'HIGH',
      color: '#3b82f6',
      bg: 'rgba(59,130,246,0.1)',
      icon: 'rainy',
      arrival: '60',
      arrivalUnit: 'mins',
      affectedZone: 'Lowland Sectors',
      accumulation: '35-50mm rainfall',
      actions: [
        { icon: 'cleaning-services', title: 'Clear Channels', priority: 'High', desc: 'Ensure all perimeter ditches are free of debris for maximum runoff.' },
        { icon: 'conveyor-belt', title: 'Move Equipment', priority: 'Urgent', desc: 'Move tractors and irrigation pumps up to high ground.' }
      ]
    });
  }

  if (id === 'heat-stress') {
    return res.json({
      id: 'W-HEAT-303',
      title: 'Heat Stress Warning',
      subtitle: 'Extreme temperatures could damage leaf tissue.',
      severity: 'HIGH',
      color: '#f59e0b',
      bg: 'rgba(245,158,11,0.1)',
      icon: 'wb-sunny',
      arrival: '10',
      arrivalUnit: 'AM',
      affectedZone: 'Unshaded Fields',
      accumulation: 'Peak UV index 11+',
      actions: [
        { icon: 'water-drop', title: 'Deep Irrigation', priority: 'High', desc: 'Apply a deep irrigation cycle early morning to keep roots cool.' },
        { icon: 'wb-sunny', title: 'Shade Application', priority: 'Medium', desc: 'If possible, deploy UV-shading for high-value nurseries.' }
      ]
    });
  }

  // Default fallback for any other ID
  res.status(200).json({
    id: 'W-GEN-000',
    title: 'General Weather Alert',
    subtitle: 'Stay alert for changing conditions.',
    severity: 'MEDIUM',
    arrival: 'N/A',
    arrivalUnit: '',
    affectedZone: 'Local Region',
    accumulation: 'Unknown',
    actions: [
      { icon: 'info', title: 'Monitor Updates', priority: 'Medium', desc: 'Check the weather dashboard hourly for changes.' }
    ]
  });
};
