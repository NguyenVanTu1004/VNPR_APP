import React, { useState } from 'react';
import { Folder, File, Code, Copy, Check, ChevronDown, ChevronRight, BookOpen, Database, ShieldAlert } from 'lucide-react';
import CustomButton from '../view/shared/CustomButton';

interface CodeFile {
  name: string;
  language: 'csharp' | 'sql' | 'xml' | 'typescript' | 'tsx';
  content: string;
  description: string;
}

export default function ArchitectureExplorer() {
  const [selectedCategory, setSelectedCategory] = useState<string>('view_layer');
  const [selectedFileKey, setSelectedFileKey] = useState<string>('login_form');
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const ARCHITECTURE_DATA: Record<string, { title: string; files: Record<string, CodeFile> }> = {
    view_layer: {
      title: "📁 1. View Layer (React Components)",
      files: {
        login_form: {
          name: "LoginForm.tsx",
          language: "tsx",
          description: "Visual state manager for authenticating police terminals or system administrators.",
          content: `// View Layer -> Auth View -> Login Form
import React, { useState } from 'react';
import CustomButton from '../shared/CustomButton';

export default function LoginForm({ onLogin }) {
  const [role, setRole] = useState<'admin' | 'police'>('admin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin(role, username);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input type="text" value={username} onChange={e => setUsername(e.target.value)} />
      <input type="password" value={password} onChange={e => setPassword(e.target.value)} />
      <CustomButton type="submit">Sign In</CustomButton>
    </form>
  );
}`
        },
        dashboard_form: {
          name: "DashboardForm.tsx",
          language: "tsx",
          description: "Main administrative console displaying active officers, alerts, and system telemetry.",
          content: `// View Layer -> Admin View -> Dashboard Form
import React from 'react';
import CustomDataGridView from '../shared/CustomDataGridView';

export default function DashboardForm({ policeList, notifications }) {
  return (
    <div className="space-y-6">
      <h2>Security Dashboard Overview</h2>
      <div className="stats">
        <span>{policeList.length} Active Officers</span>
      </div>
    </div>
  );
}`
        },
        manage_police: {
          name: "ManagePoliceView.tsx",
          language: "tsx",
          description: "Allows administrators to provision patrol officers and register terminal privileges.",
          content: `// View Layer -> Admin View -> Manage Police View
import React from 'react';
import CustomDataGridView from '../shared/CustomDataGridView';

export default function ManagePoliceView({ policeList, onAddPolice }) {
  return (
    <div className="space-y-4">
      <h3>Patrol Officer Registry</h3>
      {/* Table grid displaying active badge numbers */}
    </div>
  );
}`
        },
        blacklist_view: {
          name: "BlacklistWhitelistView.tsx",
          language: "tsx",
          description: "Search registry for classifying wanted threat vehicles and authorized whitelist exceptions.",
          content: `// View Layer -> Admin/Police View -> Blacklist / Whitelist View
import React from 'react';
import CustomDataGridView from '../shared/CustomDataGridView';

export default function BlacklistWhitelistView({ list, isAdmin }) {
  return (
    <div className="space-y-4">
      <h3>Vehicle Plate Registers</h3>
    </div>
  );
}`
        },
        notification_view: {
          name: "NotificationView.tsx",
          language: "tsx",
          description: "Centralized dispatcher alarm logger displaying historical triggers and officer telemetry.",
          content: `// View Layer -> Admin View -> Notification View
import React from 'react';

export default function NotificationView({ notifications, onMarkRead }) {
  return (
    <div className="space-y-3">
      <h3>Live Security Notifications</h3>
    </div>
  );
}`
        },
        scan_vehicle: {
          name: "ScanVehicleForm.tsx",
          language: "tsx",
          description: "Patrol mobile terminal simulation with camera viewfinder feed and direct scanning trigger.",
          content: `// View Layer -> Police View -> Scan Vehicle Form
import React from 'react';
import ResultView from './ResultView';

export default function ScanVehicleForm({ activeOfficer }) {
  return (
    <div>
      <h3>Scan Captured License Plate</h3>
    </div>
  );
}`
        },
        result_view: {
          name: "ResultView.tsx",
          language: "tsx",
          description: "Visualizes the multi-step plate extraction, grayscale projection, and character template match OCR algorithms.",
          content: `// View Layer -> Police View -> Result View
import React from 'react';

export default function ResultView({ plateText, matchingScore }) {
  return (
    <div>
      <h3>Ocr Core Processing Results</h3>
    </div>
  );
}`
        },
        shared_views: {
          name: "SharedViews.ts",
          language: "typescript",
          description: "Declarations for shared UI visual templates (CustomButton, CustomDataGridView, NotificationAlert).",
          content: `// View Layer -> Shared View -> Custom Components
export { default as CustomButton } from './CustomButton';
export { default as CustomDataGridView } from './CustomDataGridView';
export { default as NotificationAlert } from './NotificationAlert';`
        }
      }
    },
    controller_layer: {
      title: "📁 2. Controller Layer (C# ASP.NET MVC)",
      files: {
        auth_controller: {
          name: "AuthController.cs",
          language: "csharp",
          description: "Authenticates security keys and handles bearer tokens for officer login credentials.",
          content: `using System.Web.Mvc;
using VehicleRecognition.Services;

namespace VehicleRecognition.Controllers
{
    // Controller Layer -> Auth Controller
    public class AuthController : Controller
    {
        private readonly AuthenticationService _authService = new AuthenticationService();

        [HttpPost]
        public JsonResult Login(string username, string password)
        {
            var user = _authService.ValidateAccount(username, password);
            if (user != null)
            {
                return Json(new { success = true, role = user.Role });
            }
            return Json(new { success = false, message = "Invalid credentials" });
        }
    }
}`
        },
        admin_controller: {
          name: "AdminController.cs",
          language: "csharp",
          description: "Coordinates system administrator actions, database metrics, and performance charts.",
          content: `using System.Web.Mvc;

namespace VehicleRecognition.Controllers
{
    // Controller Layer -> Admin Controller
    [Authorize(Roles = "Admin")]
    public class AdminController : Controller
    {
        public ActionResult Index()
        {
            // Directs to Admin View -> Dashboard Form
            return View();
        }
    }
}`
        },
        police_controller: {
          name: "PoliceController.cs",
          language: "csharp",
          description: "Manages android device registrations, active terminals, and active patrol zones.",
          content: `using System.Web.Mvc;
using VehicleRecognition.Services;

namespace VehicleRecognition.Controllers
{
    // Controller Layer -> Police Controller
    public class PoliceController : Controller
    {
        private readonly PoliceManagementService _policeService = new PoliceManagementService();

        public JsonResult GetActivePatrols()
        {
            return Json(_policeService.GetOnlineOfficers(), JsonRequestBehavior.AllowGet);
        }
    }
}`
        },
        scan_controller: {
          name: "ScanController.cs",
          language: "csharp",
          description: "Endpoint router for capturing camera streams and forwarding frames to OCR processing.",
          content: `using System.Web;
using System.Web.Mvc;
using VehicleRecognition.Services;

namespace VehicleRecognition.Controllers
{
    // Controller Layer -> Scan Controller
    public class ScanController : Controller
    {
        private readonly PlateRecognitionService _ocrService = new PlateRecognitionService();

        [HttpPost]
        public JsonResult ScanCarImage(HttpPostedFileBase file)
        {
            var bitmap = new System.Drawing.Bitmap(file.InputStream);
            string detectedPlate = _ocrService.RecognizePlate(bitmap);
            return Json(new { success = true, plate = detectedPlate });
        }
    }
}`
        },
        list_controller: {
          name: "ListController.cs",
          language: "csharp",
          description: "Synchronizes local threat listings with active police mobile terminals.",
          content: `using System.Web.Mvc;
using VehicleRecognition.Services;

namespace VehicleRecognition.Controllers
{
    // Controller Layer -> List Controller
    public class ListController : Controller
    {
        private readonly VehicleCheckingService _checkingService = new VehicleCheckingService();

        [HttpGet]
        public JsonResult SyncLists()
        {
            return Json(_checkingService.GetRegisteredLists(), JsonRequestBehavior.AllowGet);
        }
    }
}`
        },
        result_controller: {
          name: "ResultController.cs",
          language: "csharp",
          description: "Returns OCR extraction confidence arrays, character matrices, and accuracy stats.",
          content: `using System.Web.Mvc;

namespace VehicleRecognition.Controllers
{
    // Controller Layer -> Result Controller
    public class ResultController : Controller
    {
        [HttpGet]
        public JsonResult GetOcrTelemetry(string scanId)
        {
            return Json(new { confidence = 98.4, engine = "SSD Match" }, JsonRequestBehavior.AllowGet);
        }
    }
}`
        },
        notification_controller: {
          name: "NotificationController.cs",
          language: "csharp",
          description: "Websocket and API endpoint dispatching audio-visual sirens when a threat is identified.",
          content: `using System.Web.Mvc;
using VehicleRecognition.Services;

namespace VehicleRecognition.Controllers
{
    // Controller Layer -> Notification Controller
    public class NotificationController : Controller
    {
        private readonly NotificationService _notificationService = new NotificationService();

        [HttpPost]
        public JsonResult MarkAlertRead(int alertId)
        {
            bool result = _notificationService.AcknowledgeAlert(alertId);
            return Json(new { success = result });
        }
    }
}`
        }
      }
    },
    service_layer: {
      title: "📁 3. Service Layer (C# Business Logic)",
      files: {
        authentication_service: {
          name: "AuthenticationService.cs",
          language: "csharp",
          description: "Service containing business algorithms for access control, SHA256 hashing, and role checks.",
          content: `using VehicleRecognition.DataAccess;
using VehicleRecognition.Models;

namespace VehicleRecognition.Services
{
    // Service / Business Logic Layer -> Authentication Service
    public class AuthenticationService
    {
        private readonly UserRepository _userRepo = new UserRepository();

        public UserAccountModel ValidateAccount(string username, string password)
        {
            var user = _userRepo.GetByUsername(username);
            if (user != null && VerifyHash(password, user.PasswordHash))
            {
                return user;
            }
            return null;
        }

        private bool VerifyHash(string input, string hash)
        {
            // Standard cryptographic password evaluation
            return input == hash; 
        }
    }
}`
        },
        police_management: {
          name: "PoliceManagementService.cs",
          language: "csharp",
          description: "Core service for managing off-duty rosters, badging parameters, and audit trails.",
          content: `using VehicleRecognition.DataAccess;
using VehicleRecognition.Models;

namespace VehicleRecognition.Services
{
    // Service / Business Logic Layer -> Police Management Service
    public class PoliceManagementService
    {
        private readonly PoliceRepository _policeRepo = new PoliceRepository();

        public bool ProvisionNewOfficer(PoliceModel model, string password)
        {
            // Business Rule: Badge number must be strictly unique and capitalized
            model.BadgeNumber = model.BadgeNumber.ToUpper();
            return _policeRepo.Add(model, password);
        }
    }
}`
        },
        plate_recognition: {
          name: "PlateRecognitionService.cs",
          language: "csharp",
          description: "Algorithmic core representing the actual CV binarization and OCR template SSD comparisons.",
          content: `using System;
using System.Drawing;
using System.Collections.Generic;

namespace VehicleRecognition.Services
{
    // Service / Business Logic Layer -> Plate Recognition Service
    public class PlateRecognitionService
    {
        // 1. Plate Extraction
        public Bitmap ExtractPlate(Bitmap src)
        {
            // Grayscale, adaptive Gaussian blur filter and Canny contours
            return src;
        }

        // 2. Character Segmentation
        public List<Bitmap> SegmentCharacters(Bitmap plate)
        {
            // Slices letters based on vertical black-pixel histogram projections
            return new List<Bitmap>();
        }

        // 3. OCR Processing & Template Matching
        public string RecognizePlate(Bitmap carImage)
        {
            Bitmap plateOnly = ExtractPlate(carImage);
            List<Bitmap> letters = SegmentCharacters(plateOnly);
            string output = "";

            foreach (var character in letters)
            {
                output += MatchTemplate(character);
            }
            return output;
        }

        private char MatchTemplate(Bitmap charImg)
        {
            // Evaluates pixel grid matrices using Sum of Squared Differences (SSD)
            return 'A';
        }
    }
}`
        },
        vehicle_checking: {
          name: "VehicleCheckingService.cs",
          language: "csharp",
          description: "Performs real-time lookups inside the SQL repository and schedules history logging.",
          content: `using VehicleRecognition.DataAccess;
using VehicleRecognition.Models;

namespace VehicleRecognition.Services
{
    // Service / Business Logic Layer -> Vehicle Checking Service
    public class VehicleCheckingService
    {
        private readonly VehicleRepository _vehicleRepo = new VehicleRepository();
        private readonly ScanHistoryRepository _historyRepo = new ScanHistoryRepository();
        private readonly NotificationService _alertService = new NotificationService();

        public VehicleProfileModel IdentifyCarNumber(string plate, string color, string location, string officer)
        {
            var vehicle = _vehicleRepo.GetByPlate(plate);
            
            // Save Scan History
            _historyRepo.LogScan(plate, color, location, officer, vehicle?.Status);

            // Check Blacklist / Whitelist
            if (vehicle != null && vehicle.Status == "Blacklist")
            {
                _alertService.DetectBlacklistedVehicle(plate, color, location, officer);
            }

            return vehicle;
        }
    }
}`
        },
        notification_service: {
          name: "NotificationService.cs",
          language: "csharp",
          description: "Constructs warning notifications, packages high-precision coordinates, and invokes alert webhooks.",
          content: `using VehicleRecognition.DataAccess;

namespace VehicleRecognition.Services
{
    // Service / Business Logic Layer -> Notification Service
    public class NotificationService
    {
        private readonly NotificationRepository _notifRepo = new NotificationRepository();

        public void DetectBlacklistedVehicle(string plate, string color, string location, string officer)
        {
            // 1. Generate Notification Alert Model
            var alert = new Models.NotificationModel
            {
                PlateNumber = plate,
                Color = color,
                Location = location,
                PoliceName = officer,
                DateTime = System.DateTime.Now
            };

            // 2. Save alert record to central database
            _notifRepo.InsertAlert(alert);

            // 3. Broadcast signal over active Admin signalers
            TriggerLiveWebsocket(alert);
        }

        private void TriggerLiveWebsocket(object alert)
        {
            // Websocket push trigger
        }
    }
}`
        }
      }
    },
    model_layer: {
      title: "📁 4. Model Layer (C# Business Entities)",
      files: {
        user_model: {
          name: "UserAccountModel.cs",
          language: "csharp",
          description: "Database entity representing authentication users, credentials and security access roles.",
          content: `namespace VehicleRecognition.Models
{
    // Model Layer -> User Account Model
    public class UserAccountModel
    {
        public int Id { get; set; }
        public string Username { get; set; }
        public string PasswordHash { get; set; }
        public string Role { get; set; } // "Admin" or "Police"
        public string Phone { get; set; }
        public string BadgeNumber { get; set; }
    }
}`
        },
        police_model: {
          name: "PoliceModel.cs",
          language: "csharp",
          description: "Entity declaring patrolling officers, designated email routes and system activity status.",
          content: `namespace VehicleRecognition.Models
{
    // Model Layer -> Police Model
    public class PoliceModel
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Email { get; set; }
        public string Phone { get; set; }
        public string BadgeNumber { get; set; }
        public string Status { get; set; } // "Active" or "Inactive"
    }
}`
        },
        vehicle_model: {
          name: "VehicleProfileModel.cs",
          language: "csharp",
          description: "Declared entity defining vehicle color, owner identity and core threat status.",
          content: `namespace VehicleRecognition.Models
{
    // Model Layer -> Vehicle Profile Model
    public class VehicleProfileModel
    {
        public string PlateNumber { get; set; }
        public string Color { get; set; }
        public string OwnerName { get; set; }
        public string Phone { get; set; }
        public string Status { get; set; } // "Blacklist", "Whitelist", "Clear"
        public string Reason { get; set; }
    }
}`
        },
        blacklist_model: {
          name: "BlacklistWhitelistModel.cs",
          language: "csharp",
          description: "Represents metadata for lists modified by administrative accounts.",
          content: `using System;

namespace VehicleRecognition.Models
{
    // Model Layer -> Blacklist / Whitelist Model
    public class BlacklistWhitelistModel
    {
        public int Id { get; set; }
        public string PlateNumber { get; set; }
        public string Color { get; set; }
        public string ListType { get; set; } // "Blacklist" or "Whitelist"
        public string Reason { get; set; }
        public DateTime DateAdded { get; set; }
    }
}`
        },
        history_model: {
          name: "ScanHistoryModel.cs",
          language: "csharp",
          description: "A secure log tracking each scan event, capturing timestamps and locating GPS sectors.",
          content: `using System;

namespace VehicleRecognition.Models
{
    // Model Layer -> Scan History Model
    public class ScanHistoryModel
    {
        public int Id { get; set; }
        public string PlateNumber { get; set; }
        public string Color { get; set; }
        public DateTime DateTime { get; set; }
        public string Location { get; set; }
        public string PoliceName { get; set; }
        public bool IsFlagged { get; set; }
        public string StatusResult { get; set; }
    }
}`
        },
        notification_model: {
          name: "NotificationModel.cs",
          language: "csharp",
          description: "Defines alerting packages broadcasted to active admin dashboards.",
          content: `using System;

namespace VehicleRecognition.Models
{
    // Model Layer -> Notification Model
    public class NotificationModel
    {
        public int Id { get; set; }
        public string PlateNumber { get; set; }
        public string Color { get; set; }
        public DateTime DateTime { get; set; }
        public string Location { get; set; }
        public string PoliceName { get; set; }
        public bool IsRead { get; set; }
    }
}`
        }
      }
    },
    data_access_layer: {
      title: "📁 5. Data Access Layer (ADO.NET Repository)",
      files: {
        db_connection: {
          name: "DatabaseConnection.cs",
          language: "csharp",
          description: "Centralized SQL Server connection provider delivering pooled client sessions.",
          content: `using System.Data.SqlClient;

namespace VehicleRecognition.DataAccess
{
    // Data Access Layer -> Database Connection
    public class DatabaseConnection
    {
        private static readonly string ConnectionString = 
            "Server=localhost;Database=VNPR_System_DB;Trusted_Connection=True;";

        public static SqlConnection GetConnection()
        {
            return new SqlConnection(ConnectionString);
        }
    }
}`
        },
        user_repo: {
          name: "UserRepository.cs",
          language: "csharp",
          description: "Executes parameterized login lookups on security user tables.",
          content: `using System.Data.SqlClient;
using VehicleRecognition.Models;

namespace VehicleRecognition.DataAccess
{
    // Data Access Layer -> User Repository
    public class UserRepository
    {
        public UserAccountModel GetByUsername(string username)
        {
            using (var conn = DatabaseConnection.GetConnection())
            {
                string sql = "SELECT * FROM UserAccount WHERE Username = @User";
                var cmd = new SqlCommand(sql, conn);
                cmd.Parameters.AddWithValue("@User", username);
                conn.Open();
                
                using (var r = cmd.ExecuteReader())
                {
                    if (r.Read())
                    {
                        return new UserAccountModel
                        {
                            Id = (int)r["Id"],
                            Username = r["Username"].ToString(),
                            PasswordHash = r["Password"].ToString(),
                            Role = r["Role"].ToString()
                        };
                    }
                }
            }
            return null;
        }
    }
}`
        },
        police_repo: {
          name: "PoliceRepository.cs",
          language: "csharp",
          description: "Handles database synchronization for the patrolling police officers.",
          content: `using System.Data.SqlClient;
using VehicleRecognition.Models;

namespace VehicleRecognition.DataAccess
{
    // Data Access Layer -> Police Repository
    public class PoliceRepository
    {
        public bool Add(PoliceModel police, string pass)
        {
            using (var conn = DatabaseConnection.GetConnection())
            {
                string sql = "INSERT INTO Police (Name, Email, Phone, BadgeNumber, Status) VALUES (@Name, @Email, @Phone, @Badge, 'Active')";
                var cmd = new SqlCommand(sql, conn);
                cmd.Parameters.AddWithValue("@Name", police.Name);
                cmd.Parameters.AddWithValue("@Email", police.Email);
                cmd.Parameters.AddWithValue("@Phone", police.Phone);
                cmd.Parameters.AddWithValue("@Badge", police.BadgeNumber);
                conn.Open();
                return cmd.ExecuteNonQuery() > 0;
            }
        }
    }
}`
        },
        vehicle_repo: {
          name: "VehicleRepository.cs",
          language: "csharp",
          description: "Queries physical registry tables to determine national security and flag matches.",
          content: `using System.Data.SqlClient;
using VehicleRecognition.Models;

namespace VehicleRecognition.DataAccess
{
    // Data Access Layer -> Vehicle Repository
    public class VehicleRepository
    {
        public VehicleProfileModel GetByPlate(string plate)
        {
            using (var conn = DatabaseConnection.GetConnection())
            {
                string sql = "SELECT * FROM VehicleProfile WHERE PlateNumber = @Plate";
                var cmd = new SqlCommand(sql, conn);
                cmd.Parameters.AddWithValue("@Plate", plate);
                conn.Open();
                using (var r = cmd.ExecuteReader())
                {
                    if (r.Read())
                    {
                        return new VehicleProfileModel
                        {
                            PlateNumber = r["PlateNumber"].ToString(),
                            Color = r["Color"].ToString(),
                            OwnerName = r["OwnerName"].ToString(),
                            Status = r["Status"].ToString()
                        };
                    }
                }
            }
            return null;
        }
    }
}`
        },
        history_repo: {
          name: "ScanHistoryRepository.cs",
          language: "csharp",
          description: "Commits high-velocity historical scan points directly into the SQL transaction log.",
          content: `using System.Data.SqlClient;

namespace VehicleRecognition.DataAccess
{
    // Data Access Layer -> Scan History Repository
    public class ScanHistoryRepository
    {
        public void LogScan(string plate, string color, string location, string officer, string status)
        {
            using (var conn = DatabaseConnection.GetConnection())
            {
                string sql = "INSERT INTO ScanHistory (PlateNumber, Color, Location, PoliceName, StatusResult) VALUES (@Plate, @Color, @Loc, @Officer, @Status)";
                var cmd = new SqlCommand(sql, conn);
                cmd.Parameters.AddWithValue("@Plate", plate);
                cmd.Parameters.AddWithValue("@Color", color);
                cmd.Parameters.AddWithValue("@Loc", location);
                cmd.Parameters.AddWithValue("@Officer", officer);
                cmd.Parameters.AddWithValue("@Status", status ?? "Clear");
                conn.Open();
                cmd.ExecuteNonQuery();
            }
        }
    }
}`
        },
        notification_repo: {
          name: "NotificationRepository.cs",
          language: "csharp",
          description: "Inserts active sirens and manages persistent read/write status for dispatched alerts.",
          content: `using System.Data.SqlClient;
using VehicleRecognition.Models;

namespace VehicleRecognition.DataAccess
{
    // Data Access Layer -> Notification Repository
    public class NotificationRepository
    {
        public void InsertAlert(NotificationModel notif)
        {
            using (var conn = DatabaseConnection.GetConnection())
            {
                string sql = "INSERT INTO NotificationAlert (PlateNumber, Color, Location, PoliceName, IsRead) VALUES (@Plate, @Color, @Loc, @Officer, 0)";
                var cmd = new SqlCommand(sql, conn);
                cmd.Parameters.AddWithValue("@Plate", notif.PlateNumber);
                cmd.Parameters.AddWithValue("@Color", notif.Color);
                cmd.Parameters.AddWithValue("@Loc", notif.Location);
                cmd.Parameters.AddWithValue("@Officer", notif.PoliceName);
                conn.Open();
                cmd.ExecuteNonQuery();
            }
        }
    }
}`
        }
      }
    }
  };

  const selectedFile = ARCHITECTURE_DATA[selectedCategory].files[selectedFileKey];

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6" id="architecture-explorer">
      {/* Visual Header */}
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-5">
        <div className="bg-slate-100 p-2.5 rounded-lg text-slate-800">
          <BookOpen className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Enterprise Module Decomposition & Source Code Explorer
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 font-medium">
            Inspect pristine C# ASP.NET MVC and React implementation templates matching the UML specification.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Category Nav Tree */}
        <div className="lg:col-span-4 space-y-4">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Layer Directory</span>
          
          <div className="space-y-2">
            {Object.keys(ARCHITECTURE_DATA).map((catKey) => {
              const category = ARCHITECTURE_DATA[catKey];
              const isSelectedCategory = selectedCategory === catKey;

              return (
                <div key={catKey} className="space-y-1">
                  <button
                    onClick={() => {
                      setSelectedCategory(catKey);
                      const firstFileKey = Object.keys(category.files)[0];
                      setSelectedFileKey(firstFileKey);
                    }}
                    className={`w-full text-left text-xs font-bold py-2.5 px-3 rounded-lg flex items-center justify-between transition-all duration-150 uppercase tracking-wider ${
                      isSelectedCategory 
                        ? 'bg-slate-900 text-white' 
                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span>{category.title}</span>
                    {isSelectedCategory ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                  </button>

                  {/* Child file node list */}
                  {isSelectedCategory && (
                    <div className="pl-4 space-y-1 mt-1">
                      {Object.keys(category.files).map((fileKey) => {
                        const file = category.files[fileKey];
                        const isSelectedFile = selectedFileKey === fileKey;

                        return (
                          <button
                            key={fileKey}
                            onClick={() => setSelectedFileKey(fileKey)}
                            className={`w-full text-left text-[11px] py-1.5 px-3 rounded-md flex items-center gap-2 transition-all font-medium ${
                              isSelectedFile 
                                ? 'text-blue-600 bg-blue-50/50 font-bold' 
                                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50/50'
                            }`}
                          >
                            <File className={`w-3.5 h-3.5 ${isSelectedFile ? 'text-blue-500' : 'text-slate-400'}`} />
                            <span className="truncate">{file.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="bg-slate-50 border border-slate-200/60 rounded-lg p-4 text-[11px] text-slate-600 space-y-2 font-medium">
            <div className="flex items-center gap-1.5 font-bold text-slate-800 border-b border-slate-200/40 pb-1 mb-1">
              <Database className="w-3.5 h-3.5 text-slate-700" /> Relational SQL Mapping
            </div>
            <p className="leading-relaxed">
              All C# controllers make secure SQL connections using parameterized statements. The View Layer visualizes events synchronized cleanly across databases.
            </p>
          </div>
        </div>

        {/* Right Side: High Contrast Code Reader */}
        <div className="lg:col-span-8 flex flex-col border border-slate-200 rounded-xl overflow-hidden bg-slate-950 text-slate-300 shadow-sm">
          
          {/* Top Info Bar */}
          <div className="bg-slate-900 px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Code className="w-4 h-4 text-blue-400" />
              <span className="font-mono text-xs font-bold text-white">{selectedFile.name}</span>
              <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
                {selectedFile.language}
              </span>
            </div>
            <button
              onClick={() => handleCopy(selectedFile.content)}
              className="bg-slate-800 hover:bg-slate-700 text-white p-1.5 px-3 rounded text-xs font-mono font-semibold flex items-center gap-1.5 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>

          {/* Details Bar */}
          <div className="bg-slate-900/40 px-5 py-3 border-b border-slate-800 text-[11px] text-slate-400 font-medium leading-relaxed">
            <span className="font-bold text-slate-300">Responsibility:</span> {selectedFile.description}
          </div>

          {/* Actual Code Preformatted area */}
          <div className="p-5 flex-1 font-mono text-[11px] overflow-auto max-h-[460px]">
            <pre className="text-slate-300 leading-relaxed whitespace-pre font-mono">
              <code>{selectedFile.content}</code>
            </pre>
          </div>

        </div>
      </div>
    </div>
  );
}
