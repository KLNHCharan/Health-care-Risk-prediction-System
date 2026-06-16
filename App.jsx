import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import {
  Heart, Activity, Droplets, User, Calendar, Scale, Ruler,
  Thermometer, Pill, TrendingUp, AlertCircle, CheckCircle,
  BarChart3, PieChart as PieChartIcon, Users, FileText,
  Hospital, Stethoscope, Shield, Info, ChevronRight,
  Cigarette, Wine, Dumbbell, Apple, Brain, Eye, Clock,
  Database, Target, Award, TrendingDown, AlertTriangle
} from 'lucide-react';

const API_URL = 'http://localhost:8000';

const COLORS = ['#10b981', '#f59e0b', '#f97316', '#ef4444'];

// Test cases for model validation
const TEST_CASES = [
  {
    id: 1,
    name: "Healthy Young Adult",
    description: "25-year-old, active lifestyle, normal vitals",
    expected: "Low risk for both",
    data: {
      age: 25, gender: 0, height: 165, weight: 60,
      ap_hi: 110, ap_lo: 70, cholesterol_level: 1, glucose_level: 1,
      high_bp: 0, high_chol: 0, smoker: 0, alcohol: 0,
      physical_activity: 1, stroke_history: 0, heart_disease_history: 0,
      fruits: 1, veggies: 1, healthcare: 1, no_doc_cost: 0,
      general_health: 1, mental_health_days: 0, physical_health_days: 0,
      difficulty_walking: 0, education: 5, income: 6
    }
  },
  {
    id: 2,
    name: "High Risk Senior",
    description: "70-year-old, hypertensive, diabetic history",
    expected: "High risk for both",
    data: {
      age: 70, gender: 1, height: 170, weight: 95,
      ap_hi: 165, ap_lo: 100, cholesterol_level: 3, glucose_level: 3,
      high_bp: 1, high_chol: 1, smoker: 1, alcohol: 1,
      physical_activity: 0, stroke_history: 1, heart_disease_history: 1,
      fruits: 0, veggies: 0, healthcare: 1, no_doc_cost: 1,
      general_health: 5, mental_health_days: 10, physical_health_days: 15,
      difficulty_walking: 1, education: 3, income: 3
    }
  },
  {
    id: 3,
    name: "Middle-Aged Moderate Risk",
    description: "45-year-old, slightly overweight, sedentary",
    expected: "Moderate risk",
    data: {
      age: 45, gender: 1, height: 175, weight: 88,
      ap_hi: 135, ap_lo: 88, cholesterol_level: 2, glucose_level: 2,
      high_bp: 0, high_chol: 1, smoker: 0, alcohol: 1,
      physical_activity: 0, stroke_history: 0, heart_disease_history: 0,
      fruits: 0, veggies: 1, healthcare: 1, no_doc_cost: 0,
      general_health: 3, mental_health_days: 3, physical_health_days: 5,
      difficulty_walking: 0, education: 4, income: 5
    }
  },
  {
    id: 4,
    name: "Smoker with History",
    description: "55-year-old smoker, family heart disease",
    expected: "High cardiovascular risk",
    data: {
      age: 55, gender: 1, height: 172, weight: 82,
      ap_hi: 145, ap_lo: 95, cholesterol_level: 2, glucose_level: 1,
      high_bp: 1, high_chol: 1, smoker: 1, alcohol: 1,
      physical_activity: 0, stroke_history: 0, heart_disease_history: 1,
      fruits: 0, veggies: 0, healthcare: 1, no_doc_cost: 0,
      general_health: 4, mental_health_days: 5, physical_health_days: 8,
      difficulty_walking: 0, education: 4, income: 4
    }
  },
  {
    id: 5,
    name: "Obese with Poor Diet",
    description: "50-year-old, BMI 35+, poor nutrition",
    expected: "High diabetes risk",
    data: {
      age: 50, gender: 0, height: 160, weight: 95,
      ap_hi: 140, ap_lo: 90, cholesterol_level: 2, glucose_level: 3,
      high_bp: 1, high_chol: 1, smoker: 0, alcohol: 0,
      physical_activity: 0, stroke_history: 0, heart_disease_history: 0,
      fruits: 0, veggies: 0, healthcare: 1, no_doc_cost: 0,
      general_health: 4, mental_health_days: 2, physical_health_days: 10,
      difficulty_walking: 1, education: 3, income: 4
    }
  },
  {
    id: 6,
    name: "Athletic Professional",
    description: "35-year-old athlete, excellent health",
    expected: "Very low risk",
    data: {
      age: 35, gender: 1, height: 180, weight: 75,
      ap_hi: 115, ap_lo: 75, cholesterol_level: 1, glucose_level: 1,
      high_bp: 0, high_chol: 0, smoker: 0, alcohol: 0,
      physical_activity: 1, stroke_history: 0, heart_disease_history: 0,
      fruits: 1, veggies: 1, healthcare: 1, no_doc_cost: 0,
      general_health: 1, mental_health_days: 0, physical_health_days: 0,
      difficulty_walking: 0, education: 6, income: 8
    }
  },
  {
    id: 7,
    name: "Prediabetic",
    description: "60-year-old, elevated glucose, overweight",
    expected: "Moderate to high diabetes risk",
    data: {
      age: 60, gender: 0, height: 162, weight: 78,
      ap_hi: 138, ap_lo: 85, cholesterol_level: 2, glucose_level: 2,
      high_bp: 0, high_chol: 1, smoker: 0, alcohol: 0,
      physical_activity: 1, stroke_history: 0, heart_disease_history: 0,
      fruits: 1, veggies: 1, healthcare: 1, no_doc_cost: 0,
      general_health: 3, mental_health_days: 1, physical_health_days: 3,
      difficulty_walking: 0, education: 5, income: 6
    }
  },
  {
    id: 8,
    name: "Post-Stroke Patient",
    description: "65-year-old, history of stroke",
    expected: "High cardiovascular risk",
    data: {
      age: 65, gender: 1, height: 175, weight: 85,
      ap_hi: 150, ap_lo: 95, cholesterol_level: 3, glucose_level: 2,
      high_bp: 1, high_chol: 1, smoker: 0, alcohol: 0,
      physical_activity: 0, stroke_history: 1, heart_disease_history: 0,
      fruits: 1, veggies: 1, healthcare: 1, no_doc_cost: 0,
      general_health: 4, mental_health_days: 5, physical_health_days: 12,
      difficulty_walking: 1, education: 4, income: 5
    }
  },
  {
    id: 9,
    name: "Young Smoker",
    description: "30-year-old smoker, otherwise healthy",
    expected: "Low to moderate risk",
    data: {
      age: 30, gender: 1, height: 178, weight: 72,
      ap_hi: 122, ap_lo: 78, cholesterol_level: 1, glucose_level: 1,
      high_bp: 0, high_chol: 0, smoker: 1, alcohol: 1,
      physical_activity: 1, stroke_history: 0, heart_disease_history: 0,
      fruits: 0, veggies: 0, healthcare: 1, no_doc_cost: 0,
      general_health: 2, mental_health_days: 0, physical_health_days: 0,
      difficulty_walking: 0, education: 5, income: 6
    }
  },
  {
    id: 10,
    name: "Elderly with Complications",
    description: "75-year-old, multiple conditions",
    expected: "Very high risk for both",
    data: {
      age: 75, gender: 0, height: 158, weight: 70,
      ap_hi: 170, ap_lo: 105, cholesterol_level: 3, glucose_level: 3,
      high_bp: 1, high_chol: 1, smoker: 0, alcohol: 0,
      physical_activity: 0, stroke_history: 1, heart_disease_history: 1,
      fruits: 1, veggies: 1, healthcare: 1, no_doc_cost: 0,
      general_health: 5, mental_health_days: 15, physical_health_days: 20,
      difficulty_walking: 1, education: 3, income: 3
    }
  }
];

function App() {
  const [activeTab, setActiveTab] = useState('predict');
  const [predictions, setPredictions] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [showTestCases, setShowTestCases] = useState(false);
  const [systemState, setSystemState] = useState(false);

  useEffect(() => {
    const fetchHealth = async () => {
      try {
        const response = await axios.get(`${API_URL}/health`);
        setSystemState(response.data.status === 'healthy');
      } catch (error) {
        console.error('Error fetching analytics:', error);
      }
    }
    fetchHealth()
  }, [])

  // Form state
  const [formData, setFormData] = useState({
    age: 50, gender: 0, height: 170, weight: 70,
    ap_hi: 120, ap_lo: 80, cholesterol_level: 1, glucose_level: 1,
    high_bp: 0, high_chol: 0, smoker: 0, alcohol: 0,
    physical_activity: 1, stroke_history: 0, heart_disease_history: 0,
    fruits: 1, veggies: 1, healthcare: 1, no_doc_cost: 0,
    general_health: 3, mental_health_days: 0, physical_health_days: 0,
    difficulty_walking: 0, education: 4, income: 5
  });

  useEffect(() => {
    if (activeTab === 'analytics') {
      fetchAnalytics();
      fetchPredictions();
    }
  }, [activeTab]);

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get(`${API_URL}/analytics`);
      setAnalytics(response.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  const fetchPredictions = async () => {
    try {
      const response = await axios.get(`${API_URL}/predictions?limit=50`);
      setPredictions(response.data.predictions || []);
    } catch (error) {
      console.error('Error fetching predictions:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) : parseInt(value)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const response = await axios.post(`${API_URL}/predict/combined`, formData);
      setResult(response.data);
    } catch (error) {
      console.error('Error making prediction:', error);
      alert('Error making prediction. Please check your inputs and backend connection.');
    } finally {
      setLoading(false);
    }
  };

  const loadTestCase = (testCase) => {
    setFormData(testCase.data);
    setShowTestCases(false);
    setResult(null);
  };

  const getRiskColor = (level) => {
    switch (level) {
      case 'Low': return 'bg-green-100 text-green-800 border-green-300';
      case 'Moderate': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'High': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'Very High': return 'bg-red-100 text-red-800 border-red-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getRiskProgressColor = (risk) => {
    if (risk < 0.3) return 'bg-gradient-to-r from-green-400 to-green-600';
    if (risk < 0.6) return 'bg-gradient-to-r from-yellow-400 to-yellow-600';
    if (risk < 0.8) return 'bg-gradient-to-r from-orange-400 to-orange-600';
    return 'bg-gradient-to-r from-red-400 to-red-600';
  };

  const getRiskIcon = (level) => {
    switch (level) {
      case 'Low': return <CheckCircle className="w-6 h-6" />;
      case 'Moderate': return <AlertCircle className="w-6 h-6" />;
      case 'High': return <AlertTriangle className="w-6 h-6" />;
      case 'Very High': return <AlertTriangle className="w-6 h-6" />;
      default: return <Info className="w-6 h-6" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white border-gray-200">
        <div className="container mx-auto max-w-7xl px-6 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-gradient-to-br from-indigo-600 to-blue-600 p-3 rounded-xl shadow-lg">
                <Hospital className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  Healthcare Risk Prediction
                </h1>
                <p className="text-sm text-gray-600 mt-1">
                  ML-Powered Cardiovascular & Diabetes Risk Prediction
                </p>
              </div>
            </div>
            {
              systemState ?
                <div className="flex items-center space-x-3">
                  <div className="bg-green-100 px-4 py-2 rounded-lg border border-green-300">
                    <div className="flex items-center space-x-2">
                      <Activity className="w-4 h-4 text-green-600" />
                      <span className="text-sm font-semibold text-green-700">System Active</span>
                    </div>
                  </div>
                </div>
                :
                <div className="flex items-center space-x-3">
                  <div className="bg-red-100 px-4 py-2 rounded-lg border border-red-300">
                    <div className="flex items-center space-x-2">
                      <Activity className="w-4 h-4 text-red-600" />
                      <span className="text-sm font-semibold text-red-700">System Inactive</span>
                    </div>
                  </div>
                </div>
            }

          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-b border-b border-gray-200 sticky top-0 z-40">
        <div className="container mx-auto max-w-7xl px-6">
          <div className="flex space-x-1">
            <button
              onClick={() => setActiveTab('predict')}
              className={`flex items-center space-x-2 py-4 px-6 font-semibold transition-all rounded-t-2xl border-b-2 ${activeTab === 'predict'
                ? 'text-indigo-600 border-indigo-600 bg-indigo-50'
                : 'text-gray-600 border-transparent hover:text-indigo-600 hover:bg-gray-50'
                }`}
            >
              <Stethoscope className="w-5 h-5" />
              <span>Risk Assessment</span>
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`flex items-center space-x-2 py-4 px-6 font-semibold transition-all rounded-t-2xl border-b-2 ${activeTab === 'analytics'
                ? 'text-indigo-600 border-indigo-600 bg-indigo-50'
                : 'text-gray-600 border-transparent hover:text-indigo-600 hover:bg-gray-50'
                }`}
            >
              <BarChart3 className="w-5 h-5" />
              <span>Analytics</span>
            </button>
            <button
              onClick={() => setActiveTab('test')}
              className={`flex items-center space-x-2 py-4 px-6 font-semibold transition-all rounded-t-2xl border-b-2 ${activeTab === 'test'
                ? 'text-indigo-600 border-indigo-600 bg-indigo-50'
                : 'text-gray-600 border-transparent hover:text-indigo-600 hover:bg-gray-50'
                }`}
            >
              <Target className="w-5 h-5" />
              <span>Test Cases</span>
            </button>
            <button
              onClick={() => setActiveTab('about')}
              className={`flex items-center space-x-2 py-4 px-6 font-semibold transition-all rounded-t-2xl border-b-2 ${activeTab === 'about'
                ? 'text-indigo-600 border-indigo-600 bg-indigo-50'
                : 'text-gray-600 border-transparent hover:text-indigo-600 hover:bg-gray-50'
                }`}
            >
              <Info className="w-5 h-5" />
              <span>About</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto max-w-7xl min-h-screen px-10 py-8">
        {activeTab === 'predict' && (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Input Form */}
            <div className="space-y-6 col-span-3">
              <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
                  <h2 className="text-xl font-bold text-white flex items-center">
                    <FileText className="w-6 h-6 mr-3" />
                    Patient Information
                  </h2>
                </div>

                <div className="p-6">
                  <button
                    onClick={() => setShowTestCases(!showTestCases)}
                    className="mb-4 w-full flex items-center justify-center space-x-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors border border-indigo-200"
                  >
                    <Target className="w-4 h-4" />
                    <span className="font-medium">Load Test Case</span>
                  </button>

                  {showTestCases && (
                    <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200 max-h-64 overflow-y-auto">
                      <h3 className="font-semibold text-gray-700 mb-3">Select a Test Case:</h3>
                      <div className="space-y-2">
                        {TEST_CASES.map(testCase => (
                          <button
                            key={testCase.id}
                            onClick={() => loadTestCase(testCase)}
                            className="w-full text-left p-3 bg-white rounded-lg hover:bg-indigo-50 border border-gray-200 hover:border-indigo-300 transition-all"
                          >
                            <div className="font-medium text-gray-900">{testCase.name}</div>
                            <div className="text-xs text-gray-600 mt-1">{testCase.description}</div>
                            <div className="text-xs text-indigo-600 mt-1 font-medium">Expected: {testCase.expected}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic Information */}
                    <div>
                      <h3 className="text-md font-semibold text-gray-700 mb-4 flex items-center">
                        <User className="w-5 h-5 mr-2 text-indigo-600" />
                        Basic Information
                      </h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                            <Calendar className="w-4 h-4 mr-1 text-gray-500" />
                            Age (years)
                          </label>
                          <input
                            type="number"
                            name="age"
                            value={formData.age}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                            min="1"
                            max="120"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                            <User className="w-4 h-4 mr-1 text-gray-500" />
                            Gender
                          </label>
                          <select
                            name="gender"
                            value={formData.gender}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                          >
                            <option value={0}>Female</option>
                            <option value={1}>Male</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                            <Ruler className="w-4 h-4 mr-1 text-gray-500" />
                            Height (cm)
                          </label>
                          <input
                            type="number"
                            name="height"
                            value={formData.height}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                            min="120"
                            max="220"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                            <Scale className="w-4 h-4 mr-1 text-gray-500" />
                            Weight (kg)
                          </label>
                          <input
                            type="number"
                            name="weight"
                            value={formData.weight}
                            onChange={handleInputChange}
                            step="0.1"
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                            min="30"
                            max="200"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    {/* Vital Signs */}
                    <div>
                      <h3 className="text-md font-semibold text-gray-700 mb-4 flex items-center">
                        <Activity className="w-5 h-5 mr-2 text-indigo-600" />
                        Vital Signs
                      </h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                            <Heart className="w-4 h-4 mr-1 text-red-500" />
                            Systolic BP
                          </label>
                          <input
                            type="number"
                            name="ap_hi"
                            value={formData.ap_hi}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                            min="70"
                            max="250"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                            <Heart className="w-4 h-4 mr-1 text-red-400" />
                            Diastolic BP
                          </label>
                          <input
                            type="number"
                            name="ap_lo"
                            value={formData.ap_lo}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                            min="40"
                            max="200"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                            <Droplets className="w-4 h-4 mr-1 text-blue-500" />
                            Cholesterol
                          </label>
                          <select
                            name="cholesterol_level"
                            value={formData.cholesterol_level}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                          >
                            <option value={1}>Normal</option>
                            <option value={2}>Above Normal</option>
                            <option value={3}>High</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                            <Thermometer className="w-4 h-4 mr-1 text-orange-500" />
                            Glucose
                          </label>
                          <select
                            name="glucose_level"
                            value={formData.glucose_level}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                          >
                            <option value={1}>Normal</option>
                            <option value={2}>Above Normal</option>
                            <option value={3}>High</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Medical History */}
                    <div>
                      <h3 className="text-md font-semibold text-gray-700 mb-4 flex items-center">
                        <FileText className="w-5 h-5 mr-2 text-indigo-600" />
                        Medical History
                      </h3>
                      <div className="grid grid-cols-2 gap-3">
                        <label className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 cursor-pointer transition-all">
                          <input
                            type="checkbox"
                            name="high_bp"
                            checked={formData.high_bp === 1}
                            onChange={(e) => setFormData(prev => ({ ...prev, high_bp: e.target.checked ? 1 : 0 }))}
                            className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500"
                          />
                          <span className="text-sm font-medium text-gray-700">High BP</span>
                        </label>
                        <label className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 cursor-pointer transition-all">
                          <input
                            type="checkbox"
                            name="high_chol"
                            checked={formData.high_chol === 1}
                            onChange={(e) => setFormData(prev => ({ ...prev, high_chol: e.target.checked ? 1 : 0 }))}
                            className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500"
                          />
                          <span className="text-sm font-medium text-gray-700">High Cholesterol</span>
                        </label>
                        <label className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 cursor-pointer transition-all">
                          <input
                            type="checkbox"
                            name="stroke_history"
                            checked={formData.stroke_history === 1}
                            onChange={(e) => setFormData(prev => ({ ...prev, stroke_history: e.target.checked ? 1 : 0 }))}
                            className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500"
                          />
                          <span className="text-sm font-medium text-gray-700">Stroke History</span>
                        </label>
                        <label className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 cursor-pointer transition-all">
                          <input
                            type="checkbox"
                            name="heart_disease_history"
                            checked={formData.heart_disease_history === 1}
                            onChange={(e) => setFormData(prev => ({ ...prev, heart_disease_history: e.target.checked ? 1 : 0 }))}
                            className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500"
                          />
                          <span className="text-sm font-medium text-gray-700">Heart Disease</span>
                        </label>
                      </div>
                    </div>

                    {/* Lifestyle */}
                    <div>
                      <h3 className="text-md font-semibold text-gray-700 mb-4 flex items-center">
                        <Dumbbell className="w-5 h-5 mr-2 text-indigo-600" />
                        Lifestyle Factors
                      </h3>
                      <div className="grid grid-cols-2 gap-3">
                        <label className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 cursor-pointer transition-all">
                          <input
                            type="checkbox"
                            name="smoker"
                            checked={formData.smoker === 1}
                            onChange={(e) => setFormData(prev => ({ ...prev, smoker: e.target.checked ? 1 : 0 }))}
                            className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500"
                          />
                          <Cigarette className="w-4 h-4 text-gray-600" />
                          <span className="text-sm font-medium text-gray-700">Smoker</span>
                        </label>
                        <label className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 cursor-pointer transition-all">
                          <input
                            type="checkbox"
                            name="alcohol"
                            checked={formData.alcohol === 1}
                            onChange={(e) => setFormData(prev => ({ ...prev, alcohol: e.target.checked ? 1 : 0 }))}
                            className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500"
                          />
                          <Wine className="w-4 h-4 text-gray-600" />
                          <span className="text-sm font-medium text-gray-700">Alcohol</span>
                        </label>
                        <label className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 cursor-pointer transition-all">
                          <input
                            type="checkbox"
                            name="physical_activity"
                            checked={formData.physical_activity === 1}
                            onChange={(e) => setFormData(prev => ({ ...prev, physical_activity: e.target.checked ? 1 : 0 }))}
                            className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500"
                          />
                          <Dumbbell className="w-4 h-4 text-gray-600" />
                          <span className="text-sm font-medium text-gray-700">Active</span>
                        </label>
                        <label className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 cursor-pointer transition-all">
                          <input
                            type="checkbox"
                            name="fruits"
                            checked={formData.fruits === 1}
                            onChange={(e) => setFormData(prev => ({ ...prev, fruits: e.target.checked ? 1 : 0 }))}
                            className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500"
                          />
                          <Apple className="w-4 h-4 text-gray-600" />
                          <span className="text-sm font-medium text-gray-700">Fruits</span>
                        </label>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 px-6 rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                    >
                      {loading ? (
                        <>
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                          <span>Analyzing...</span>
                        </>
                      ) : (
                        <>
                          <TrendingUp className="w-5 h-5" />
                          <span>Assess Risk</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>
            </div>

            {/* Results Panel */}
            <div className="space-y-4 col-span-2">
              {result ? (
                <>
                  {/* Overall Risk Card */}
                  <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
                      <h2 className="text-xl font-bold text-white flex items-center">
                        <Shield className="w-6 h-6 mr-3" />
                        Assessment Results
                      </h2>
                    </div>
                    <div className="p-6">
                      <div className={`inline-flex items-center space-x-3 px-6 py-3 rounded-xl text-lg font-bold border-2 ${getRiskColor(result.risk_level)}`}>
                        {getRiskIcon(result.risk_level)}
                        <span>{result.risk_level} Risk</span>
                      </div>
                      <p className="text-gray-700 mt-4 text-md">{result.combined_risk}</p>
                      <div className="mt-4 flex items-center text-sm text-gray-500">
                        <Clock className="w-4 h-4 mr-2" />
                        <span>Assessed: {new Date(result.timestamp).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Cardiovascular Risk */}
                  <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
                    <div className="p-6">
                      <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                        <Heart className="w-6 h-6 mr-3 text-red-500" />
                        Cardiovascular Disease Risk
                      </h3>
                      <div className="mb-4">
                        <div className="flex justify-between mb-3">
                          <span className="text-gray-700 font-medium">Risk Score</span>
                          <span className="text-2xl font-bold text-gray-900">
                            {(result.cardiovascular_risk * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                          <div
                            className={`h-3 rounded-full transition-all duration-500 ${getRiskProgressColor(result.cardiovascular_risk)}`}
                            style={{ width: `${result.cardiovascular_risk * 100}%` }}
                          />
                        </div>
                      </div>
                      <div className={`inline-flex items-center space-x-2 px-5 py-2.5 rounded-lg text-sm font-semibold ${result.cardiovascular_prediction === 'Positive'
                        ? 'bg-red-100 text-red-800 border border-red-300'
                        : 'bg-green-100 text-green-800 border border-green-300'
                        }`}>
                        {result.cardiovascular_prediction === 'Positive' ? (
                          <>
                            <AlertTriangle className="w-4 h-4" />
                            <span>Elevated Risk Detected</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle className="w-4 h-4" />
                            <span>Low Risk</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Diabetes Risk */}
                  <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
                    <div className="p-6">
                      <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                        <Droplets className="w-6 h-6 mr-3 text-blue-500" />
                        Diabetes Risk
                      </h3>
                      <div className="mb-4">
                        <div className="flex justify-between mb-3">
                          <span className="text-gray-700 font-medium">Risk Score</span>
                          <span className="text-2xl font-bold text-gray-900">
                            {(result.diabetes_risk * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                          <div
                            className={`h-3 rounded-full transition-all duration-500 ${getRiskProgressColor(result.diabetes_risk)}`}
                            style={{ width: `${result.diabetes_risk * 100}%` }}
                          />
                        </div>
                      </div>
                      <div className={`inline-flex items-center space-x-2 px-5 py-2.5 rounded-lg text-sm font-semibold ${result.diabetes_prediction === 'Positive'
                        ? 'bg-red-100 text-red-800 border border-red-300'
                        : 'bg-green-100 text-green-800 border border-green-300'
                        }`}>
                        {result.diabetes_prediction === 'Positive' ? (
                          <>
                            <AlertTriangle className="w-4 h-4" />
                            <span>Elevated Risk Detected</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle className="w-4 h-4" />
                            <span>Low Risk</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 px-6 py-4 border-b border-gray-200">
                      <h3 className="text-lg font-bold text-gray-800 flex items-center">
                        <Brain className="w-6 h-6 mr-3 text-green-600" />
                        Personalized Recommendations
                      </h3>
                    </div>
                    <div className="p-6">
                      <ul className="space-y-3">
                        {result.recommendations.map((rec, idx) => (
                          <li key={idx} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                            {/* <ChevronRight className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" /> */}
                            <span className="text-gray-700 text-sm">{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </>
              ) : (
                <div className="bg-white rounded-2xl shadow-lg border-2 border-dashed border-gray-300 p-12 text-center">
                  <div className="bg-indigo-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Stethoscope className="w-10 h-10 text-indigo-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">
                    Ready for Assessment
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Complete the patient information form and click "Assess Risk" for a comprehensive evaluation.
                  </p>
                  <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
                    <Award className="w-4 h-4" />
                    <span>ML-Powered Analysis • 70%+ Accuracy</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'test' && (
          <div className="max-w-6xl mx-auto">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-5">
                <h2 className="text-2xl font-bold text-white flex items-center">
                  <Target className="w-7 h-7 mr-3" />
                  Model Test Cases
                </h2>
                <p className="text-purple-100 mt-1">Validate model predictions with standardized scenarios</p>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {TEST_CASES.map(testCase => (
                    <div key={testCase.id} className="border border-gray-200 rounded-xl p-5 hover:shadow-md transition-all bg-gradient-to-br from-white to-gray-50">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-900 text-lg">{testCase.name}</h3>
                          <p className="text-sm text-gray-600 mt-1">{testCase.description}</p>
                        </div>
                        <div className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-semibold">
                          #{testCase.id}
                        </div>
                      </div>
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                        <p className="text-sm font-semibold text-blue-900 mb-1">Expected Result:</p>
                        <p className="text-sm text-blue-700">{testCase.expected}</p>
                      </div>
                      <button
                        onClick={() => {
                          loadTestCase(testCase);
                          setActiveTab('predict');
                        }}
                        className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-2.5 px-4 rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg flex items-center justify-center space-x-2"
                      >
                        <Eye className="w-4 h-4" />
                        <span>Load & Test</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && analytics && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-shadow">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-gray-600 text-sm font-medium">Total Assessments</div>
                  <Database className="w-5 h-5 text-indigo-600" />
                </div>
                <div className="text-3xl font-bold text-indigo-600">
                  {analytics.total_predictions}
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-shadow">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-gray-600 text-sm font-medium">Cardiovascular Risk</div>
                  <Heart className="w-5 h-5 text-red-600" />
                </div>
                <div className="text-3xl font-bold text-red-600">
                  {analytics.cardiovascular_positive_rate}%
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-shadow">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-gray-600 text-sm font-medium">Diabetes Risk</div>
                  <Droplets className="w-5 h-5 text-orange-600" />
                </div>
                <div className="text-3xl font-bold text-orange-600">
                  {analytics.diabetes_positive_rate}%
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-shadow">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-gray-600 text-sm font-medium">Both Conditions</div>
                  <AlertTriangle className="w-5 h-5 text-purple-600" />
                </div>
                <div className="text-3xl font-bold text-purple-600">
                  {analytics.both_positive}
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center">
                  <PieChartIcon className="w-5 h-5 mr-2 text-indigo-600" />
                  Risk Level Distribution
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={Object.entries(analytics.risk_level_distribution || {}).map(([name, value]) => ({ name, value }))}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {Object.entries(analytics.risk_level_distribution || {}).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center">
                  <BarChart3 className="w-5 h-5 mr-2 text-indigo-600" />
                  Average Risk Scores
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={[
                    { name: 'Cardiovascular', risk: analytics.average_cardiovascular_risk * 100 },
                    { name: 'Diabetes', risk: analytics.average_diabetes_risk * 100 }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="risk" fill="#6366f1" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Predictions */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-bold text-gray-800 flex items-center">
                  <Clock className="w-5 h-5 mr-2 text-indigo-600" />
                  Recent Assessments
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left py-3 px-6 text-sm font-semibold text-gray-700">Date</th>
                      <th className="text-left py-3 px-6 text-sm font-semibold text-gray-700">Cardiovascular</th>
                      <th className="text-left py-3 px-6 text-sm font-semibold text-gray-700">Diabetes</th>
                      <th className="text-left py-3 px-6 text-sm font-semibold text-gray-700">Risk Level</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {predictions.slice(-10).reverse().map((pred, idx) => (
                      <tr key={idx} className="hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-6 text-sm text-gray-600">
                          {new Date(pred.timestamp).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-6">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${pred.cardiovascular_prediction === 'Positive'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-green-100 text-green-800'
                            }`}>
                            {pred.cardiovascular_prediction}
                          </span>
                        </td>
                        <td className="py-3 px-6">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${pred.diabetes_prediction === 'Positive'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-green-100 text-green-800'
                            }`}>
                            {pred.diabetes_prediction}
                          </span>
                        </td>
                        <td className="py-3 px-6">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${getRiskColor(pred.risk_level)}`}>
                            {pred.risk_level}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'about' && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-5">
                <h2 className="text-2xl font-bold text-white flex items-center">
                  <Info className="w-7 h-7 mr-3" />
                  About This System
                </h2>
              </div>

              <div className="p-8 space-y-8 text-gray-700">
                <section>
                  <h3 className="text-xl font-bold mb-4 flex items-center text-gray-800">
                    <Target className="w-6 h-6 mr-3 text-indigo-600" />
                    Purpose
                  </h3>
                  <p className="leading-relaxed">
                    This ML-powered healthcare risk prediction system uses advanced machine learning
                    algorithms to assess the risk of cardiovascular disease and diabetes based on
                    patient health data and lifestyle factors.
                  </p>
                </section>

                <section>
                  <h3 className="text-xl font-bold mb-4 flex items-center text-gray-800">
                    <Database className="w-6 h-6 mr-3 text-indigo-600" />
                    Technology Stack
                  </h3>
                  <ul className="space-y-3">
                    <li className="flex items-start">
                      <ChevronRight className="w-5 h-5 text-indigo-600 mr-2 mt-0.5" />
                      <div><strong>Machine Learning:</strong> Ensemble models (XGBoost, Random Forest, Gradient Boosting)</div>
                    </li>
                    <li className="flex items-start">
                      <ChevronRight className="w-5 h-5 text-indigo-600 mr-2 mt-0.5" />
                      <div><strong>Big Data Processing:</strong> Apache Spark for analytics (PySpark)</div>
                    </li>
                    <li className="flex items-start">
                      <ChevronRight className="w-5 h-5 text-indigo-600 mr-2 mt-0.5" />
                      <div><strong>Backend:</strong> FastAPI with Python</div>
                    </li>
                    <li className="flex items-start">
                      <ChevronRight className="w-5 h-5 text-indigo-600 mr-2 mt-0.5" />
                      <div><strong>Frontend:</strong> React with Tailwind CSS</div>
                    </li>
                    <li className="flex items-start">
                      <ChevronRight className="w-5 h-5 text-indigo-600 mr-2 mt-0.5" />
                      <div><strong>Data Processing:</strong> Pandas, NumPy, Scikit-learn</div>
                    </li>
                  </ul>
                </section>

                <section>
                  <h3 className="text-xl font-bold mb-4 flex items-center text-gray-800">
                    <Award className="w-6 h-6 mr-3 text-indigo-600" />
                    Model Performance
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-5 rounded-xl border border-blue-200">
                      <div className="flex items-center mb-3">
                        <Heart className="w-6 h-6 text-red-500 mr-2" />
                        <h4 className="font-bold text-gray-900">Cardiovascular Model</h4>
                      </div>
                      <p className="text-sm text-gray-700">Accuracy: &gt;70%</p>
                      <p className="text-sm text-gray-700">upto 70,000 training samples</p>
                    </div>
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-5 rounded-xl border border-green-200">
                      <div className="flex items-center mb-3">
                        <Droplets className="w-6 h-6 text-blue-500 mr-2" />
                        <h4 className="font-bold text-gray-900">Diabetes Model</h4>
                      </div>
                      <p className="text-sm text-gray-700">Accuracy: &gt;70%</p>
                      <p className="text-sm text-gray-700">236,000+ training samples</p>
                    </div>
                  </div>
                </section>

                <section>
                  <h3 className="text-xl font-bold mb-4 flex items-center text-gray-800">
                    <AlertTriangle className="w-6 h-6 mr-3 text-yellow-600" />
                    Important Disclaimer
                  </h3>
                  <div className="bg-yellow-50 border-l-4 border-yellow-400 p-5 rounded-r-lg">
                    <p className="text-gray-800">
                      This system is designed for educational and screening purposes only.
                      It should NOT replace professional medical advice, diagnosis, or treatment.
                      Always consult qualified healthcare providers for medical decisions.
                    </p>
                  </div>
                </section>

                {/* <section>
                  <h3 className="text-xl font-bold mb-4 flex items-center text-gray-800">
                    <Hospital className="w-6 h-6 mr-3 text-indigo-600" />
                    Contact & Support
                  </h3>
                  <p>
                    For technical support or inquiries about this system, please contact your 
                    healthcare IT administrator.
                  </p>
                </section> */}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white shadow-sm border-t border-gray-200 mt-16">
        <div className="container mx-auto px-6 py-6 text-center text-gray-600">
          <p className="flex items-center justify-center space-x-2">
            <span>© 2026 Healthcare Risk Prediction System | Powered by ML & Big Data Analytics</span>
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;