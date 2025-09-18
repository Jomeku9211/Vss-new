import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  TextInput,
  ActivityIndicator,
  FlatList,
  Modal,
} from 'react-native';
import { ApiService } from '../../shared/services/ApiService';
import { CreateOrderRequest, ClientDetails, Client, Stock } from '../../shared/types';

interface CreateOrderScreenProps {
  navigation: any;
}

const STEPS = {
  CLIENT: 'client',
  PRODUCT_CATEGORY: 'product_category',
  PRODUCT_DETAILS: 'product_details',
  PRODUCT_CONFIG: 'product_config',
  REVIEW: 'review'
};

const PRODUCT_CATEGORIES = [
  { id: 'hr_sheet', name: 'HR SHEET', description: 'Hot Rolled Steel Sheets' },
  { id: 'hr_coil', name: 'HR COIL', description: 'Hot Rolled Steel Coils' },
  { id: 'cr_sheet', name: 'CR SHEET', description: 'Cold Rolled Steel Sheets' },
  { id: 'cr_coil', name: 'CR COIL', description: 'Cold Rolled Steel Coils' },
  { id: 'gp_coil', name: 'GP COIL', description: 'Galvanized Plain Coils' },
  { id: 'color_coil', name: 'COLOR COIL', description: 'Color Coated Coils' },
  { id: 'gc_sheet', name: 'GC SHEET', description: 'Galvanized Corrugated Sheets' },
  { id: 'gc_coil', name: 'GC COIL', description: 'Galvanized Corrugated Coils' },
  { id: 'profile_sheet', name: 'PROFILE SHEET', description: 'Profile Steel Sheets' },
  { id: 'gp_sheet', name: 'GP SHEET', description: 'Galvanized Plain Sheets' },
  { id: 'cp_sheet', name: 'CP SHEET', description: 'Color Painted Sheets' },
  { id: 'cp_coil', name: 'CP COIL', description: 'Color Painted Coils' }
];

// Portal-inspired option lists
const COMPANY_OPTIONS = ['NSAIL', 'JSW', 'Manoj', 'AMNS', 'TATA', 'ESSAR', 'SAIL', 'ASIAN'];
const GRADE_OPTIONS = ['PRIME', 'SECOND', 'DEFECTIVE', 'TEST'];
const COLOR_OPTIONS = ['REG','SP','TL','BLUE','HITE','SECO RED','BRICK RED','YELLOW','DARK GREY','LiGHT GREAY','ENVIR GREEN','ROAL BLUE'];
const COATING_OPTIONS = ['70', '80', '90', '100', '120', '150', '180'];
const TEMPER_OPTIONS = ['FULL HARD', 'SEMI HARD', 'SOFT', 'EXTRA SOFT', 'DD', 'EDD', '2062', '1079'];
const GUARD_FILM_OPTIONS = ['WITHOUT', 'SKYLINE', 'HINDUSTAN', 'ASIA', 'RANGOLI'];

export const CreateOrderScreen: React.FC<CreateOrderScreenProps> = ({ navigation }) => {
  const [currentStep, setCurrentStep] = useState(STEPS.CLIENT);
  const [loading, setLoading] = useState(false);
  
  // Client data
  const [clientDetails, setClientDetails] = useState<ClientDetails>({
    clientName: '',
    firmName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    deliveryDate: '',
  });
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [clientSearch, setClientSearch] = useState('');
  const [addClientOpen, setAddClientOpen] = useState(false);
  const [newClient, setNewClient] = useState<ClientDetails>({
    clientName: '',
    firmName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    deliveryDate: '',
  });
  
  // Product data
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [productDetails, setProductDetails] = useState({
    company: '',
    grade: '',
    color: '',
    coating: '',
    temper: '',
    guardFilm: '',
  });
  const [combinations, setCombinations] = useState<any[]>([]);
  const [cart, setCart] = useState<any[]>([]);
  
  // Stock data
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [stockAvailability, setStockAvailability] = useState<Record<string, { isAvailable: boolean; message: string; checking: boolean }>>({});
  const [categoryAvailability, setCategoryAvailability] = useState<{ checking: boolean; isAvailable: boolean | null; message: string }>({ checking: false, isAvailable: null, message: '' });

  // Dropdown selector state
  const [selector, setSelector] = useState<null | { key: keyof typeof productDetails; options: string[] }>(null);

  // Derived
  const filteredClients = useMemo(() => {
    console.log('📊 CreateOrderScreen: filteredClients useMemo called, clients.length:', clients.length);
    const q = clientSearch.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter((c) =>
      (c.clientName || '').toLowerCase().includes(q) ||
      (c.firmName || '').toLowerCase().includes(q) ||
      (c.city || '').toLowerCase().includes(q) ||
      (c.phone || '').toLowerCase().includes(q)
    );
  }, [clients, clientSearch]);
  
  // Load clients and stocks on mount
  useEffect(() => {
    console.log('🚀 CreateOrderScreen: useEffect called - loading clients and stocks');
    loadClients();
    loadStocks();
  }, []);

  // Auto-check on details fill or when returning to product details page
  useEffect(() => {
    const allDetailsFilled = !!(
      selectedCategory &&
      productDetails.company &&
      productDetails.grade &&
      productDetails.color &&
      productDetails.coating &&
      productDetails.temper &&
      productDetails.guardFilm
    );
    
    console.log('🔍 Auto-check triggered:', {
      allDetailsFilled,
      selectedCategory,
      productDetails,
      currentStep
    });
    
    // Check stock when all fields are filled AND we're on the product details step
    if (allDetailsFilled && currentStep === STEPS.PRODUCT_DETAILS) {
      console.log('🚀 All fields filled and on product details step, checking stock availability...');
      checkStockAvailability(selectedCategory, productDetails);
    }
  }, [selectedCategory, productDetails, currentStep]);

  const loadClients = async () => {
    try {
      console.log('🔥 CreateOrderScreen.loadClients: Starting to load clients...');
      const response = await ApiService.getClients();
      console.log('🔥 CreateOrderScreen.loadClients: Response:', response);
      if (response.success && response.data) {
        console.log(`🔥 CreateOrderScreen.loadClients: Setting ${response.data.length} clients`);
        console.log('🔥 First client data:', response.data[0]);
        setClients(response.data as any);
        console.log('🔥 setClients called successfully');
      } else {
        console.error('🔥 CreateOrderScreen.loadClients: Failed to load clients:', response.error);
      }
    } catch (error) {
      console.error('🔥 CreateOrderScreen.loadClients: Error:', error);
    }
  };

  const loadStocks = async () => {
    try {
      const response = await ApiService.getStocks();
      if (response.success && response.data) {
        setStocks(response.data as any);
      }
    } catch (error) {
      console.error('Failed to load stocks:', error);
    }
  };

  const handleCreateOrder = async () => {
    if (!clientDetails.clientName || cart.length === 0) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const orderData: CreateOrderRequest = {
        clientDetails,
        products: cart.map(item => ({
          category: selectedCategory,
          company: productDetails.company,
          grade: productDetails.grade,
          color: productDetails.color,
          coating: productDetails.coating,
          temper: productDetails.temper,
          guardFilm: productDetails.guardFilm,
          thickness: parseFloat(item.thickness),
          width: parseFloat(item.width),
          length: parseFloat(item.length),
          pieces: item.pieces,
          rate: item.rate,
          includeGST: item.includeGST,
        }))
      };

      const response = await ApiService.createOrder(orderData);
      if (response.success) {
        Alert.alert(
          'Success',
          'Order created successfully!',
          [
            {
              text: 'OK',
              onPress: () => {
                // Reset form
                setCurrentStep(STEPS.CLIENT);
                setClientDetails({
                  clientName: '',
                  firmName: '',
                  email: '',
                  phone: '',
                  address: '',
                  city: '',
                  deliveryDate: '',
                });
                setSelectedClient(null);
                setSelectedCategory('');
                setProductDetails({
                  company: '',
                  grade: '',
                  color: '',
                  coating: '',
                  temper: '',
                  guardFilm: '',
                });
                setCombinations([]);
                setCart([]);
                navigation.navigate('Orders');
              },
            },
          ]
        );
      } else {
        Alert.alert('Error', response.error || 'Failed to create order');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to create order');
    } finally {
      setLoading(false);
    }
  };

  const updateClientDetails = (field: keyof ClientDetails, value: string) => {
    setClientDetails(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleClientSelect = (client: Client) => {
    setSelectedClient(client);
    setClientDetails({
      clientName: client.clientName,
      firmName: client.firmName,
      email: client.email || '',
      phone: client.phone,
      address: client.address || '',
      city: client.city,
      deliveryDate: '',
    });
    // Auto-advance to product category step
    setCurrentStep(STEPS.PRODUCT_CATEGORY);
  };

  // Clear stock availability when product category changes
  const handleCategorySelect = async (categoryId: string) => {
    setSelectedCategory(categoryId);
    // Clear existing stock availability for the new category
    setStockAvailability({});
    // Category-level availability check (no details yet)
    setCategoryAvailability({ checking: true, isAvailable: null, message: 'Checking availability...' });
    try {
      // Check if any stock exists for this product category (with default values)
      const resp = await ApiService.checkProductCategoryAvailability(
        categoryId,
        'NSAIL', // Default company
        'PRIME', // Default grade
        'REG',   // Default color
        '80',    // Default coating
        'SOFT',  // Default temper
        'WITHOUT' // Default guard film
      );
      const ok = (resp as any).success && (resp as any).data?.isAvailable;
      setCategoryAvailability({ 
        checking: false, 
        isAvailable: !!ok, 
        message: ok ? 'Stock available for this product category' : 'No stock available for this product category' 
      });
    } catch (e) {
      setCategoryAvailability({ checking: false, isAvailable: null, message: 'Error checking stock' });
    }
    // Auto-advance to Product Details
    setCurrentStep(STEPS.PRODUCT_DETAILS);
  };

  const handleAddClient = async (proceedNext: boolean = false) => {
    if (!newClient.clientName || !newClient.firmName || !newClient.phone || !newClient.city) {
      Alert.alert('Error', 'Please fill Client Name, Firm Name, Phone, and City');
      return;
    }
    try {
      const res = await ApiService.createClient(newClient);
      if (res.success && res.data) {
        const created = res.data as any as Client;
        // Ensure id exists for FlatList
        const withId = (created as any).id ? created : ({ id: `new-${Date.now()}`, ...created } as any);
        setClients((prev) => [withId, ...prev]);
        setSelectedClient(withId);
        setClientDetails(withId as any);
        setAddClientOpen(false);
        setNewClient({ clientName: '', firmName: '', email: '', phone: '', address: '', city: '', deliveryDate: '' });
        if (proceedNext) {
          setCurrentStep(STEPS.PRODUCT_CATEGORY);
        }
      } else {
        Alert.alert('Error', res.error || 'Failed to add client');
      }
    } catch (e) {
      Alert.alert('Error', 'Failed to add client');
    }
  };

  const checkStockAvailability = async (category: string, details: any) => {
    const key = `${category}_${details.company}_${details.grade}_${details.color}_${details.coating}_${details.temper}_${details.guardFilm}`;
    
    console.log('🔍 Checking stock availability for:', {
      category,
      details,
      key
    });
    
    setStockAvailability(prev => ({
      ...prev,
      [key]: { isAvailable: false, message: 'Checking...', checking: true }
    }));

    try {
      console.log('📡 Calling API to check stock availability...');
      // Use the new product category availability check (without dimensions)
      const response = await ApiService.checkProductCategoryAvailability(
        category,
        details.company,
        details.grade,
        details.color,
        details.coating,
        details.temper,
        details.guardFilm
      );

      console.log('📡 API response:', response);
      
      const isAvailable = response.success && (response as any).data?.isAvailable;
      const message = (response as any).data?.message || 'Stock check completed';
      
      console.log('📊 Stock availability result:', { isAvailable, message });

      setStockAvailability(prev => ({
        ...prev,
        [key]: {
          isAvailable,
          message,
          checking: false
        }
      }));
    } catch (error) {
      console.error('❌ Error checking stock availability:', error);
      setStockAvailability(prev => ({
        ...prev,
        [key]: {
          isAvailable: false,
          message: 'Error checking stock',
          checking: false
        }
      }));
    }
  };

  const addToCart = (combination: any) => {
    const cartItem = {
      ...combination,
      category: selectedCategory,
      company: productDetails.company,
      grade: productDetails.grade,
      color: productDetails.color,
      coating: productDetails.coating,
      temper: productDetails.temper,
      guardFilm: productDetails.guardFilm,
    };
    setCart(prev => [...prev, cartItem]);
  };

  const removeFromCart = (index: number) => {
    setCart(prev => prev.filter((_, i) => i !== index));
  };


  const renderClientStep = () => (
    <ScrollView style={styles.stepContainer}>
      <Text style={styles.stepHeader}>Select Client</Text>

      {/* Search and Add New */}
      <View style={[styles.section, styles.sectionContainer]} >
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={[styles.searchInputWithIcon]}
            placeholder="Search clients by name, firm, city, phone"
            placeholderTextColor="#7A8899"
            value={clientSearch}
            onChangeText={setClientSearch}
          />
        </View>
        <TouchableOpacity
          style={styles.addClientFull}
          onPress={() => setAddClientOpen(true)}
        >
          <Text style={styles.addClientFullText}>Add New Client</Text>
        </TouchableOpacity>
      </View>

      {/* Existing Clients */}
      <View style={styles.section}>
        <FlatList
          data={filteredClients}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.clientCard,
                selectedClient?.id === item.id && styles.clientCardSelected,
              ]}
              onPress={() => handleClientSelect(item)}
            >
              <View style={styles.clientAvatar}><Text style={styles.clientAvatarText}>{(item.clientName || item.firmName || 'C').charAt(0)}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.clientName}>{item.clientName}</Text>
                <Text style={styles.firmName}>{item.firmName}</Text>
                <Text style={styles.clientDetails}>{item.city} • {item.phone}</Text>
              </View>
            </TouchableOpacity>
          )}
          style={styles.clientList}
        />
      </View>

      {/* Add Client Modal */}
      <Modal visible={addClientOpen} transparent animationType="fade" onRequestClose={() => setAddClientOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>Add New Client</Text>
              <TouchableOpacity onPress={() => setAddClientOpen(false)}>
                <Text style={styles.closeText}>Close ✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Client Name *</Text>
              <TextInput
                style={styles.input}
                value={newClient.clientName}
                onChangeText={(v) => setNewClient(prev => ({ ...prev, clientName: v }))}
                placeholder="Enter client name"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Firm Name *</Text>
              <TextInput
                style={styles.input}
                value={newClient.firmName}
                onChangeText={(v) => setNewClient(prev => ({ ...prev, firmName: v }))}
                placeholder="Enter firm name"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                value={newClient.email}
                onChangeText={(v) => setNewClient(prev => ({ ...prev, email: v }))}
                placeholder="Enter email"
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Phone *</Text>
              <TextInput
                style={styles.input}
                value={newClient.phone}
                onChangeText={(v) => setNewClient(prev => ({ ...prev, phone: v }))}
                placeholder="Enter phone"
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Address</Text>
              <TextInput
                style={styles.input}
                value={newClient.address}
                onChangeText={(v) => setNewClient(prev => ({ ...prev, address: v }))}
                placeholder="Enter address"
                multiline
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>City *</Text>
              <TextInput
                style={styles.input}
                value={newClient.city}
                onChangeText={(v) => setNewClient(prev => ({ ...prev, city: v }))}
                placeholder="Enter city"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Delivery Date</Text>
              <TextInput
                style={styles.input}
                value={newClient.deliveryDate}
                onChangeText={(v) => setNewClient(prev => ({ ...prev, deliveryDate: v }))}
                placeholder="YYYY-MM-DD"
              />
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
              <TouchableOpacity style={[styles.addClientButton, styles.addClientPrimary]} onPress={() => handleAddClient(false)}>
                <Text style={styles.addClientButtonText}>Add</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.addClientButton, styles.addClientGreen]} onPress={() => handleAddClient(true)}>
                <Text style={styles.addClientButtonText}>Add & Create Order</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );

  const renderProductCategoryStep = () => (
    <ScrollView style={styles.stepContainer}>
      <View style={styles.stepHeaderRow}>
        <TouchableOpacity onPress={goPrev} accessibilityRole="button" style={styles.backButton}>
          <View style={styles.backArrowContainer}>
            <Text style={styles.backArrow}>←</Text>
          </View>
        </TouchableOpacity>
        <Text style={styles.stepHeader}>Product Category</Text>
      </View>
      
      {/* Selected Client Information */}
      {selectedClient && (
        <View style={styles.clientInfoCard}>
          <Text style={styles.clientInfoName}>{selectedClient.clientName}</Text>
          <Text style={styles.clientInfoCompany}>{selectedClient.firmName}</Text>
        </View>
      )}
      
      <View style={styles.section}>
        <View style={styles.categoryGrid}>
          {PRODUCT_CATEGORIES.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryCard,
                selectedCategory === category.id && styles.categoryCardSelected,
              ]}
              onPress={() => handleCategorySelect(category.id)}
            >
              <Text style={styles.categoryName}>{category.name}</Text>
              <Text style={styles.categoryDescription}>{category.description}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );

  const renderProductDetailsStep = () => {
    const detailsComplete = !!(
      productDetails.company &&
      productDetails.grade &&
      productDetails.color &&
      productDetails.coating &&
      productDetails.temper &&
      productDetails.guardFilm
    );
    const detailsKey = `${selectedCategory}_${productDetails.company}_${productDetails.grade}_${productDetails.color}_${productDetails.coating}_${productDetails.temper}_${productDetails.guardFilm}`;
    const status = stockAvailability[detailsKey];
    const isAvailable = status?.isAvailable === true && status?.checking === false;
    const canProceedNext = detailsComplete && isAvailable;
    
    // Get selected category info
    const selectedCategoryInfo = PRODUCT_CATEGORIES.find(cat => cat.id === selectedCategory);
    
    return (
    <ScrollView style={styles.stepContainer}>
      <View style={styles.stepHeaderRow}>
        <TouchableOpacity onPress={goPrev} accessibilityRole="button" style={styles.backButton}>
          <View style={styles.backArrowContainer}>
            <Text style={styles.backArrow}>←</Text>
          </View>
        </TouchableOpacity>
        <Text style={styles.stepHeader}>Product Details</Text>
      </View>

      {/* Selected Client and Product Information */}
      <View style={styles.selectionInfoCard}>
        {/* Client Info */}
        {selectedClient && (
          <View style={styles.selectionRow}>
            <Text style={styles.selectionLabel}>Client:</Text>
            <View style={styles.selectionValue}>
              <Text style={styles.selectionText}>{selectedClient.clientName}</Text>
              <Text style={styles.selectionSubText}>{selectedClient.firmName}</Text>
            </View>
          </View>
        )}
        
        {/* Product Category Info */}
        {selectedCategoryInfo && (
          <View style={styles.selectionRow}>
            <Text style={styles.selectionLabel}>Product:</Text>
            <View style={styles.selectionValue}>
              <Text style={styles.selectionText}>{selectedCategoryInfo.name}</Text>
              <Text style={styles.selectionSubText}>{selectedCategoryInfo.description}</Text>
            </View>
          </View>
        )}
      </View>

      <View style={styles.section}>
        {/* Company */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Company *</Text>
          <TouchableOpacity style={styles.dropdown} onPress={() => setSelector({ key: 'company', options: COMPANY_OPTIONS })}>
            <Text style={styles.dropdownText}>{productDetails.company || 'Select company'}</Text>
          </TouchableOpacity>
        </View>
        {/* Grade */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Grade *</Text>
          <TouchableOpacity style={styles.dropdown} onPress={() => setSelector({ key: 'grade', options: GRADE_OPTIONS })}>
            <Text style={styles.dropdownText}>{productDetails.grade || 'Select grade'}</Text>
          </TouchableOpacity>
        </View>
        {/* Color */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Color *</Text>
          <TouchableOpacity style={styles.dropdown} onPress={() => setSelector({ key: 'color', options: COLOR_OPTIONS })}>
            <Text style={styles.dropdownText}>{productDetails.color || 'Select color'}</Text>
          </TouchableOpacity>
        </View>
        {/* Coating */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Coating *</Text>
          <TouchableOpacity style={styles.dropdown} onPress={() => setSelector({ key: 'coating', options: COATING_OPTIONS })}>
            <Text style={styles.dropdownText}>{productDetails.coating || 'Select coating'}</Text>
          </TouchableOpacity>
        </View>
        {/* Temper */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Temper *</Text>
          <TouchableOpacity style={styles.dropdown} onPress={() => setSelector({ key: 'temper', options: TEMPER_OPTIONS })}>
            <Text style={styles.dropdownText}>{productDetails.temper || 'Select temper'}</Text>
          </TouchableOpacity>
        </View>
        {/* Guard Film */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Guard Film *</Text>
          <TouchableOpacity style={styles.dropdown} onPress={() => setSelector({ key: 'guardFilm', options: GUARD_FILM_OPTIONS })}>
            <Text style={styles.dropdownText}>{productDetails.guardFilm || 'Select guard film'}</Text>
          </TouchableOpacity>
        </View>

        {/* Stock Availability Status with Check Button */}
        {(() => {
          const detailsKey = `${selectedCategory}_${productDetails.company}_${productDetails.grade}_${productDetails.color}_${productDetails.coating}_${productDetails.temper}_${productDetails.guardFilm}`;
          const status = stockAvailability[detailsKey];
          const allFieldsFilled = !!(
            selectedCategory && productDetails.company && productDetails.grade && 
            productDetails.color && productDetails.coating && productDetails.temper && productDetails.guardFilm
          );
          
          return (
            <View style={styles.stockStatusCard}>
              <View style={styles.stockStatusHeader}>
                <Text style={styles.stockStatusTitle}>Stock Status</Text>
                <View style={styles.stockStatusActions}>
                  {status && (
                    <View style={[
                      styles.stockStatusBadge,
                      status.checking ? styles.badgeNeutral : status.isAvailable ? styles.badgeSuccess : styles.badgeError
                    ]}>
                      <Text style={styles.badgeText}>
                        {status.checking ? 'Checking...' : status.isAvailable ? 'Available' : 'Not Available'}
                      </Text>
                    </View>
                  )}
                  <TouchableOpacity
                    style={[
                      styles.checkStockButton,
                      !allFieldsFilled && styles.checkStockButtonDisabled
                    ]}
                    onPress={() => {
                      if (allFieldsFilled) {
                        console.log('🔄 Manual stock check triggered');
                        checkStockAvailability(selectedCategory, productDetails);
                      }
                    }}
                    disabled={!allFieldsFilled}
                  >
                    <Text style={[
                      styles.checkStockButtonText,
                      !allFieldsFilled && styles.checkStockButtonTextDisabled
                    ]}>
                      {status?.checking ? 'Checking...' : 'Check Again'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
              
              {!status && allFieldsFilled && (
                <Text style={styles.stockStatusText}>All fields filled - stock will be checked automatically</Text>
              )}
              
              {!allFieldsFilled && (
                <Text style={styles.stockStatusText}>Fill all fields to check stock availability</Text>
              )}
            </View>
          );
        })()}

        <View style={styles.localActions}>
          <TouchableOpacity
            style={[styles.button, styles.primaryButton, !canProceedNext && styles.buttonDisabled]}
            disabled={!canProceedNext}
            onPress={() => setCurrentStep(STEPS.PRODUCT_CONFIG)}
          >
            <Text style={[styles.buttonText, { color: '#fff' }]}>Next</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Options Selector Modal */}
      <Modal visible={!!selector} transparent animationType="fade" onRequestClose={() => setSelector(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>Select Value</Text>
              <TouchableOpacity onPress={() => setSelector(null)}>
                <Text style={styles.closeText}>Close ✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 360 }}>
              {(selector?.options || []).map((opt) => (
                <TouchableOpacity key={opt} style={styles.optionItem} onPress={() => {
                  if (selector) {
                    setProductDetails(prev => ({ ...prev, [selector.key]: opt }));
                  }
                  setSelector(null);
                }}>
                  <Text style={styles.optionText}>{opt}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
  };

  const renderProductConfigStep = () => (
    <ScrollView style={styles.stepContainer}>
      <View style={styles.stepHeaderRow}>
        <Text style={styles.stepHeader}>Product Configuration</Text>
        <TouchableOpacity onPress={goPrev} accessibilityRole="button">
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Dimensions & Specifications</Text>
        <View style={styles.placeholder}>
          <Text style={styles.placeholderText}>
            Product configuration interface will be implemented here
          </Text>
          <Text style={styles.placeholderSubtext}>
            This will include thickness, width, length, pieces, and rate inputs
          </Text>
        </View>
      </View>
    </ScrollView>
  );

  const renderReviewStep = () => (
    <ScrollView style={styles.stepContainer}>
      <Text style={styles.stepHeader}>Order Review</Text>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Client Details</Text>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryText}>
            {clientDetails.clientName} ({clientDetails.firmName})
          </Text>
          <Text style={styles.summaryText}>{clientDetails.email}</Text>
          <Text style={styles.summaryText}>{clientDetails.phone}</Text>
          <Text style={styles.summaryText}>
            {clientDetails.city} - {clientDetails.deliveryDate}
          </Text>
        </View>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Products ({cart.length})</Text>
        {cart.length > 0 ? (
          cart.map((item, index) => (
            <View key={index} style={styles.productCard}>
              <Text style={styles.productTitle}>
                {selectedCategory} - {productDetails.company} - {productDetails.grade}
              </Text>
              <Text style={styles.productDetails}>
                {item.thickness}mm × {item.width}mm × {item.length}mm
              </Text>
              <Text style={styles.productDetails}>
                Pieces: {item.pieces} | Rate: ₹{item.rate}/kg
              </Text>
              <TouchableOpacity
                style={styles.removeButton}
                onPress={() => removeFromCart(index)}
              >
                <Text style={styles.removeButtonText}>Remove</Text>
              </TouchableOpacity>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No products added</Text>
        )}
      </View>
    </ScrollView>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case STEPS.CLIENT:
        return renderClientStep();
      case STEPS.PRODUCT_CATEGORY:
        return renderProductCategoryStep();
      case STEPS.PRODUCT_DETAILS:
        return renderProductDetailsStep();
      case STEPS.PRODUCT_CONFIG:
        return renderProductConfigStep();
      case STEPS.REVIEW:
        return renderReviewStep();
      default:
        return renderClientStep();
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case STEPS.CLIENT:
        return !!selectedClient;
      case STEPS.PRODUCT_CATEGORY:
        return !!selectedCategory;
      case STEPS.PRODUCT_DETAILS:
        return (
          !!productDetails.company &&
          !!productDetails.grade &&
          !!productDetails.color &&
          !!productDetails.coating &&
          !!productDetails.temper &&
          !!productDetails.guardFilm
        );
      case STEPS.PRODUCT_CONFIG:
        return cart.length > 0;
      case STEPS.REVIEW:
        return true;
      default:
        return false;
    }
  };


  const goPrev = () => {
    const steps = Object.values(STEPS);
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1] as any);
    }
  };

  const goNext = () => {
    const steps = Object.values(STEPS);
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex < steps.length - 1) {
      setCurrentStep(steps[currentIndex + 1] as any);
    }
  };

  return (
    <View style={styles.container}>

      <View style={styles.content}>
        {renderCurrentStep()}
      </View>

      {currentStep !== STEPS.CLIENT && currentStep !== STEPS.PRODUCT_CATEGORY && currentStep !== STEPS.PRODUCT_DETAILS && currentStep !== STEPS.PRODUCT_CONFIG && (
        <View style={styles.navigation}>
          {currentStep !== STEPS.CLIENT && (
            <TouchableOpacity
              style={styles.button}
              onPress={goPrev}
            >
              <Text style={styles.buttonText}>Previous</Text>
            </TouchableOpacity>
          )}
          
          {currentStep !== STEPS.REVIEW ? (
            <TouchableOpacity
              style={[
                styles.button,
                styles.primaryButton,
                !canProceed() && styles.buttonDisabled,
              ]}
              onPress={goNext}
              disabled={!canProceed()}
            >
              <Text style={[styles.buttonText, { color: '#fff' }]}>Next</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[
                styles.button,
                styles.primaryButton,
                (!canProceed() || loading) && styles.buttonDisabled,
              ]}
              onPress={handleCreateOrder}
              disabled={!canProceed() || loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={[styles.buttonText, { color: '#fff' }]}>Create Order</Text>
              )}
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  content: {
    flex: 1,
  },
  stepContainer: {
    flex: 1,
    padding: 20,
  },
  stepHeader: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 20,
  },
  stepHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  backArrowContainer: {
    width: 40,
    height: 40,
    backgroundColor: '#f8f9fa',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e9ecef',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
    textAlign: 'center',
  },
  backArrow: {
    fontSize: 24,
    color: '#1A263B',
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 24,
  },
  backButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionContainer: {
    gap: 12,
  },
  searchContainer: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#7A8899',
    borderRadius: 8,
    backgroundColor: '#fff',
    height: 48,
  },
  searchIcon: {
    position: 'absolute',
    left: 12,
    zIndex: 1,
  },
  searchInputWithIcon: {
    flex: 1,
    paddingLeft: 36,
    borderWidth: 0,
    fontSize: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 12,
  },
  clientList: {
    flex: 1,
  },
  clientCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  clientCardSelected: {
    borderColor: '#1A263B',
    backgroundColor: '#F5F7FA',
  },
  clientAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1A263B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clientAvatarText: {
    color: '#fff',
    fontWeight: '700',
  },
  clientName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 4,
  },
  firmName: {
    fontSize: 14,
    color: '#7f8c8d',
    marginBottom: 2,
  },
  clientDetails: {
    fontSize: 12,
    color: '#95a5a6',
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2c3e50',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e1e8ed',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInputWrapper: {
    flex: 1,
    maxWidth: '85%',
  },
  searchInput: {
    width: '100%',
  },
  dropdown: {
    borderWidth: 1,
    borderColor: '#e1e8ed',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#fff',
  },
  dropdownText: {
    fontSize: 16,
    color: '#2c3e50',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  categoryCard: {
    width: '48%',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e1e8ed',
    alignItems: 'center',
  },
  categoryCardSelected: {
    borderColor: '#1A263B',
    backgroundColor: '#F5F7FA',
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
    textAlign: 'center',
    marginBottom: 4,
  },
  categoryDescription: {
    fontSize: 12,
    color: '#7f8c8d',
    textAlign: 'center',
  },
  checkStockButton: {
    backgroundColor: '#27ae60',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  checkStockButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  stockStatus: {
    marginTop: 8,
    padding: 8,
    backgroundColor: '#f8f9fa',
    borderRadius: 4,
  },
  stockStatusText: {
    fontSize: 14,
    color: '#2c3e50',
    textAlign: 'center',
  },
  placeholder: {
    backgroundColor: '#ecf0f1',
    padding: 40,
    borderRadius: 8,
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 16,
    color: '#7f8c8d',
    textAlign: 'center',
    marginBottom: 8,
  },
  placeholderSubtext: {
    fontSize: 14,
    color: '#95a5a6',
    textAlign: 'center',
  },
  summaryCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e1e8ed',
  },
  summaryText: {
    fontSize: 14,
    color: '#2c3e50',
    marginBottom: 4,
  },
  productCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e1e8ed',
  },
  productTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 8,
  },
  productDetails: {
    fontSize: 14,
    color: '#7f8c8d',
    marginBottom: 4,
  },
  removeButton: {
    alignSelf: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#e74c3c',
    borderRadius: 4,
    marginTop: 8,
  },
  removeButtonText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '500',
  },
  emptyText: {
    fontSize: 16,
    color: '#7f8c8d',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e1e8ed',
  },
  button: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#3498db',
    minWidth: 100,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#1A263B',
  },
  buttonDisabled: {
    backgroundColor: '#bdc3c7',
    borderColor: '#bdc3c7',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3498db',
  },
  addButton: {
    display: 'none',
  },
  addButtonText: {
    display: 'none',
  },
  addClientFull: {
    marginTop: 12,
    width: '100%',
    borderRadius: 8,
    backgroundColor: '#1A263B',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  addClientFullText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2c3e50',
  },
  closeText: {
    fontSize: 14,
    color: '#7f8c8d',
  },
  optionItem: {
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  optionText: {
    fontSize: 16,
    color: '#2c3e50',
  },
  addClientButton: {
    flex: 1,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  addClientPrimary: {
    backgroundColor: '#1A263B',
  },
  addClientGreen: {
    backgroundColor: '#3BAF7A',
  },
  addClientButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  badgeRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    borderRadius: 9999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  badgeText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  badgeSuccess: {
    backgroundColor: '#3BAF7A',
  },
  badgeError: {
    backgroundColor: '#E74C3C',
  },
  badgeNeutral: {
    backgroundColor: '#7A8899',
  },
  badgeMessage: {
    color: '#7A8899',
    fontSize: 12,
  },
  localActions: {
    marginTop: 20,
    alignItems: 'flex-end',
  },
  clientInfoCard: {
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1A263B',
    borderLeftWidth: 4,
    borderLeftColor: '#1A263B',
  },
  clientInfoName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A263B',
    marginBottom: 2,
  },
  clientInfoCompany: {
    fontSize: 14,
    fontWeight: '500',
    color: '#7A8899',
  },
  selectionInfoCard: {
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderLeftWidth: 4,
    borderLeftColor: '#1A263B',
  },
  selectionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  selectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7A8899',
    width: 60,
    marginRight: 12,
    marginTop: 2,
  },
  selectionValue: {
    flex: 1,
  },
  selectionText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A263B',
    marginBottom: 2,
  },
  selectionSubText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#7A8899',
  },
  stockStatusCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginTop: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  stockStatusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  stockStatusTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2c3e50',
  },
  stockStatusActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stockStatusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  stockStatusText: {
    fontSize: 14,
    color: '#7A8899',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  stockStatusMessage: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  stockStatusNote: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2c3e50',
  },
  checkStockButton: {
    backgroundColor: '#1A263B',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    minWidth: 100,
    alignItems: 'center',
  },
  checkStockButtonDisabled: {
    backgroundColor: '#bdc3c7',
  },
  checkStockButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  checkStockButtonTextDisabled: {
    color: '#7f8c8d',
  },
});