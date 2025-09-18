# VSS Order Management Mobile Apps

This directory contains React Native mobile applications for different user roles in the VSS Order Management System.

## 📱 **Available Mobile Apps**

### **1. Sales Manager App**
- **Features**: Order creation, client management, order tracking
- **Screens**: Dashboard, Orders, Create Order, Clients, Order Details
- **Color Theme**: Blue (#3498db)

### **2. Production Head App**
- **Features**: Order approval, team assignment, production monitoring
- **Screens**: Dashboard, Approvals, Assignments, Orders, Order Details
- **Color Theme**: Purple (#9b59b6)

### **3. Production Incharge App**
- **Features**: Production task management, batch selection, progress tracking
- **Screens**: Dashboard, Tasks, Batches, Progress
- **Color Theme**: Orange (#e67e22)

### **4. Dispatch Manager App**
- **Features**: Dispatch management, weight entry, delivery tracking
- **Screens**: Dashboard, Dispatch Queue, Weight Entry, Delivery
- **Color Theme**: Green (#27ae60)

## 🚀 **Setup Instructions**

### **Prerequisites**
- Node.js (v16 or higher)
- React Native CLI
- Android Studio (for Android development)
- Xcode (for iOS development)

### **Installation**

1. **Install Dependencies**
   ```bash
   cd mobile
   npm install
   ```

2. **Install React Native CLI (if not already installed)**
   ```bash
   npm install -g react-native-cli
   ```

3. **Install Pods (iOS only)**
   ```bash
   cd ios && pod install && cd ..
   ```

### **Configuration**

1. **Update API Base URL**
   - Open `mobile/shared/services/ApiService.ts`
   - Replace `https://your-app.vercel.app/api` with your actual Vercel URL

2. **Update API Base URL in AuthService**
   - Open `mobile/shared/services/AuthService.ts`
   - Replace `https://your-app.vercel.app/api` with your actual Vercel URL

### **Running the Apps**

#### **Android**
```bash
# Start Metro bundler
npm start

# Run on Android (in another terminal)
npm run android
```

#### **iOS**
```bash
# Start Metro bundler
npm start

# Run on iOS (in another terminal)
npm run ios
```

## 🏗️ **Project Structure**

```
mobile/
├── shared/                    # Shared components and services
│   ├── types/                 # TypeScript type definitions
│   ├── services/              # API and authentication services
│   ├── components/            # Shared UI components
│   └── navigation/            # Navigation components
├── sales-manager/             # Sales Manager app
│   ├── screens/               # Screen components
│   └── components/            # App-specific components
├── production-head/           # Production Head app
│   ├── screens/
│   └── components/
├── production-incharge/       # Production Incharge app
│   ├── screens/
│   └── components/
├── dispatch-manager/          # Dispatch Manager app
│   ├── screens/
│   └── components/
├── package.json
├── index.js
└── README.md
```

## 🔐 **Authentication**

All mobile apps use role-based authentication:

- **Sales Manager**: `sales_manager`
- **Production Head**: `production_head`
- **Production Incharge**: `production_incharge`
- **Dispatch Manager**: `dispatch_manager`

## 📡 **API Integration**

The mobile apps connect to the same backend API as the web application:

- **Base URL**: `https://your-app.vercel.app/api`
- **Authentication**: Bearer token
- **Endpoints**: Role-specific API endpoints

## 🎨 **UI/UX Features**

- **Role-based theming**: Each app has its own color scheme
- **Responsive design**: Works on different screen sizes
- **Offline support**: Basic offline functionality
- **Real-time updates**: Live data synchronization
- **Intuitive navigation**: Easy-to-use interface

## 🔧 **Development**

### **Adding New Screens**
1. Create screen component in appropriate role folder
2. Add to navigator in `shared/navigation/`
3. Update navigation types if needed

### **Adding New API Calls**
1. Add method to `shared/services/ApiService.ts`
2. Update types in `shared/types/index.ts`
3. Use in screen components

### **Styling Guidelines**
- Use consistent color schemes per role
- Follow Material Design principles
- Ensure accessibility compliance
- Test on different screen sizes

## 📦 **Building for Production**

### **Android APK**
```bash
npm run build:android
```

### **iOS Archive**
```bash
npm run build:ios
```

## 🐛 **Troubleshooting**

### **Common Issues**

1. **Metro bundler issues**
   ```bash
   npx react-native start --reset-cache
   ```

2. **Android build issues**
   ```bash
   cd android && ./gradlew clean && cd ..
   ```

3. **iOS build issues**
   ```bash
   cd ios && pod install && cd ..
   ```

4. **API connection issues**
   - Check API base URL configuration
   - Verify network connectivity
   - Check authentication tokens

## 📞 **Support**

For technical support or questions:
- Check the main project documentation
- Review API documentation
- Contact the development team

## 🔄 **Updates**

To update the mobile apps:
1. Pull latest changes from repository
2. Run `npm install` to update dependencies
3. Update API configurations if needed
4. Test on both Android and iOS
5. Deploy to app stores

---

**Note**: Make sure to update the API base URLs with your actual Vercel deployment URL before running the apps.
