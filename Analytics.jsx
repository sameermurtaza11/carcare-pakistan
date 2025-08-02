import { 
  BarChart3, 
  Plus, 
  Camera, 
  Upload, 
  Receipt, 
  DollarSign,
  TrendingUp,
  TrendingDown,
  PieChart,
  Calendar,
  Filter,
  Search,
  Edit,
  Trash2,
  Eye,
  Download,
  AlertCircle,
  CheckCircle,
  Info,
  Car,
  FileText,
  Image as ImageIcon,
  X,
  Scan
} from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import dataService from '../../services/dataService.js';
import expenseCalculations from '../../utils/expenseCalculations.js';

function Analytics({ vehicles }) {
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [expenses, setExpenses] = useState([]);
  const [fuelLogs, setFuelLogs] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview'); // overview, expenses, insights, reports
  const [timeframe, setTimeframe] = useState('month');
  const [filterCategory, setFilterCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const [formData, setFormData] = useState({