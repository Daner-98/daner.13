// Property data array - Initially empty for CEO to add their own data
// Property data array - Initially empty for CEO to add their own data
// Fix for View Details translation issue - 2025-09-27
let properties = [];

// Helper function to convert file to data URL
function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// Sample data for transactions (initially empty)
// Sample data for transactions (initially empty)
let transactions = [];

// Sample data for contacts (initially empty)
// Sample data for contacts (initially empty)
let contacts = [];

// Sample data for finances (initially empty)
let finances = [];

// Admin accounts storage
let adminAccounts = [];

// Registration requests storage
let registrationRequests = [];

// Current logged-in user
let currentUser = null;

// Helper function to check if current user can see property names in Featured Properties (CEO and admin only)
function canSeePropertyNames() {
    return currentUser && (currentUser.role === 'ceo' || currentUser.role === 'admin');
}

// Helper function to check if current user can see property names in View section (public access)
function canSeePropertyNamesPublic() {
    return true; // Always allow public access
}

// Helper function to check if current user can see phone numbers in View section (public access)
function canSeePhoneNumbersPublic() {
    return true; // Always allow public access
}

// Helper function to check if current user can see descriptions in View section (public access)
function canSeeDescriptionsPublic() {
    return true; // Always allow public access
}

// Helper function to get displayable phone number
function getDisplayablePhoneNumber(property) {
    if (canSeePropertyNames()) {
        return property.phoneNumber || 'N/A';
    } else {
        return 'CALL US';
    }
}

// Helper function to get displayable description
function getDisplayableDescription(property) {
    if (canSeePropertyNames()) {
        return property.description || 'No description available.';
    } else {
        return 'Contact us for more details about this property.';
    }
}

// Helper function to get displayable property name
function getDisplayablePropertyName(property) {
    if (canSeePropertyNames()) {
        return property.name || 'N/A';
    } else {
        return 'CALL US';
    }
}

// Helper function to get displayable phone number for View section (public access)
function getDisplayablePhoneNumberPublic(property) {
    if (canSeePhoneNumbersPublic()) {
        return property.phoneNumber || 'N/A';
    } else {
        return 'CALL US';
    }
}

// Helper function to get displayable description for View section (public access)
function getDisplayableDescriptionPublic(property) {
    if (canSeeDescriptionsPublic()) {
        return property.description || 'No description available.';
    } else {
        return 'Contact us for more details about this property.';
    }
}

// Helper function to get displayable property name for View section (public access)
function getDisplayablePropertyNamePublic(property) {
    if (canSeePropertyNamesPublic()) {
        return property.name || 'N/A';
    } else {
        return 'CALL US';
    }
}

// Daily visits tracking
let dailyVisits = {
    date: null,
    count: 0
};

// Function to track daily visits
function trackDailyVisit() {
    const today = new Date().toDateString();
    const storedVisits = localStorage.getItem('dailyVisits');
    
    if (storedVisits) {
        const visitData = JSON.parse(storedVisits);
        
        // Check if it's a new day
        if (visitData.date === today) {
            // Same day, increment count
            visitData.count += 1;
        } else {
            // New day, reset count
            visitData.date = today;
            visitData.count = 1;
        }
        
        dailyVisits = visitData;
    } else {
        // First visit ever
        dailyVisits = {
            date: today,
            count: 1
        };
    }
    
    // Save to localStorage
    localStorage.setItem('dailyVisits', JSON.stringify(dailyVisits));
    
    return dailyVisits.count;
}

// Function to get today's visit count
function getTodayVisitCount() {
    const today = new Date().toDateString();
    const storedVisits = localStorage.getItem('dailyVisits');
    
    if (storedVisits) {
        const visitData = JSON.parse(storedVisits);
        
        if (visitData.date === today) {
            return visitData.count;
        }
    }
    
    return 0;
}

// Function to update daily visits notification in CEO dashboard
function updateDailyVisitsNotification() {
    const visitCountElement = document.getElementById('daily-visits-count');
    if (visitCountElement) {
        const count = getTodayVisitCount();
        visitCountElement.textContent = count;
        
        // Add animation effect for new visits
        if (count > 0) {
            const notification = document.getElementById('daily-visits-notification');
            if (notification) {
                notification.style.animation = 'none';
                notification.offsetHeight; // Trigger reflow
                notification.style.animation = 'pulseNotification 1s ease';
            }
        }
    }
}

// Function to configure dashboard access based on user role
function configureDashboardAccess(user) {
    const dashboardTabs = {
        transactions: document.querySelector('[data-tab="transactions"]'),
        contacts: document.querySelector('[data-tab="contacts"]'),
        finances: document.querySelector('[data-tab="finances"]'),
        registrations: document.querySelector('[data-tab="registrations"]')
    };
    
    const dashboardSections = {
        transactions: document.getElementById('transactions-tab'),
        contacts: document.getElementById('contacts-tab'),
        finances: document.getElementById('finances-tab'),
        registrations: document.getElementById('registrations-tab')
    };
    
    // Get add buttons for role-based access
    const addButtons = {
        property: document.getElementById('add-property-btn'),
        transaction: document.getElementById('add-transaction-btn'),
        contact: document.getElementById('add-contact-btn'),
        finance: document.getElementById('add-finance-btn')
    };
    
    if (user.role === 'admin') {
        // Regular admin: View properties and transactions, but hide other sections
        // Hide tabs (except transactions which admin can now see)
        if (dashboardTabs.contacts) dashboardTabs.contacts.style.display = 'none';
        if (dashboardTabs.finances) dashboardTabs.finances.style.display = 'none';
        if (dashboardTabs.registrations) dashboardTabs.registrations.style.display = 'none';
        
        // Show transactions tab for admin
        if (dashboardTabs.transactions) dashboardTabs.transactions.style.display = 'flex';
        
        // Hide sections (except transactions which admin can now see)
        if (dashboardSections.contacts) dashboardSections.contacts.style.display = 'none';
        if (dashboardSections.finances) dashboardSections.finances.style.display = 'none';
        if (dashboardSections.registrations) dashboardSections.registrations.style.display = 'none';
        
        // Show transactions section for admin
        if (dashboardSections.transactions) dashboardSections.transactions.style.display = 'block';
        
        // Hide add/edit/delete buttons from properties and transactions tables for regular admins
        hideActionButtons();
        
        // Update dashboard title
        const dashboardTitle = document.querySelector('.dashboard-header-top h2');
        if (dashboardTitle) {
            dashboardTitle.innerHTML = '<i class="fas fa-tachometer-alt"></i> Admin Dashboard';
        }
        
        // Hide daily visits notification for regular admins
        const visitsNotification = document.getElementById('daily-visits-notification');
        if (visitsNotification) visitsNotification.style.display = 'none';
        
    } else if (user.role === 'ceo') {
        // CEO: Full access to everything
        // Show all tabs
        if (dashboardTabs.transactions) dashboardTabs.transactions.style.display = 'flex';
        if (dashboardTabs.contacts) dashboardTabs.contacts.style.display = 'flex';
        if (dashboardTabs.finances) dashboardTabs.finances.style.display = 'flex';
        if (dashboardTabs.registrations) dashboardTabs.registrations.style.display = 'flex';
        
        // Show all sections
        if (dashboardSections.transactions) dashboardSections.transactions.style.display = 'block';
        if (dashboardSections.contacts) dashboardSections.contacts.style.display = 'block';
        if (dashboardSections.finances) dashboardSections.finances.style.display = 'block';
        if (dashboardSections.registrations) dashboardSections.registrations.style.display = 'block';
        
        // Show action buttons
        showActionButtons();
        
        // Update dashboard title
        const dashboardTitle = document.querySelector('.dashboard-header-top h2');
        if (dashboardTitle) {
            dashboardTitle.innerHTML = '<i class="fas fa-tachometer-alt"></i> CEO Dashboard';
        }
        
        // Show daily visits notification for CEO
        const visitsNotification = document.getElementById('daily-visits-notification');
        if (visitsNotification) visitsNotification.style.display = 'flex';
    }
}

// Function to hide action buttons for regular admins
function hideActionButtons() {
    // Hide add buttons for properties and transactions
    const addPropertyBtn = document.getElementById('add-property-btn');
    const addTransactionBtn = document.getElementById('add-transaction-btn');
    if (addPropertyBtn) addPropertyBtn.style.display = 'none';
    if (addTransactionBtn) addTransactionBtn.style.display = 'none';
    
    // Hide edit/delete buttons from tables (will be handled in table loading functions)
    document.querySelectorAll('.btn-edit, .btn-delete').forEach(btn => {
        btn.style.display = 'none';
    });
}

// Function to show action buttons for CEO
function showActionButtons() {
    // Show add buttons for CEO
    const addPropertyBtn = document.getElementById('add-property-btn');
    const addTransactionBtn = document.getElementById('add-transaction-btn');
    if (addPropertyBtn) addPropertyBtn.style.display = 'inline-block';
    if (addTransactionBtn) addTransactionBtn.style.display = 'inline-block';
    
    // Show edit/delete buttons
    document.querySelectorAll('.btn-edit, .btn-delete').forEach(btn => {
        btn.style.display = 'inline-block';
    });
}

// Function to load data from localStorage
async function loadDataFromLocalStorage() {
    try {
        // Load properties data
        const propertiesData = localStorage.getItem('properties');
        if (propertiesData) {
            properties = JSON.parse(propertiesData);
        } else {
            // Load initial properties data from JSON file if localStorage is empty
            try {
                const response = await fetch('data.properties.json');
                const data = await response.json();
                properties = data;
                localStorage.setItem('properties', JSON.stringify(properties));
            } catch (error) {
                console.error('Error loading initial properties data:', error);
            }
        }
        
        // Load transactions data
        const transactionsData = localStorage.getItem('transactions');
        if (transactionsData) {
            transactions = JSON.parse(transactionsData);
        } else {
            // Load initial transactions data from JSON file if localStorage is empty
            fetch('data.transactions.json')
                .then(response => response.json())
                .then(data => {
                    transactions = data;
                    localStorage.setItem('transactions', JSON.stringify(transactions));
                })
                .catch(error => console.error('Error loading initial transactions data:', error));
        }
        
        // Load contacts data
        const contactsData = localStorage.getItem('contacts');
        if (contactsData) {
            contacts = JSON.parse(contactsData);
        } else {
            // Load initial contacts data from JSON file if localStorage is empty
            fetch('data.contacts.json')
                .then(response => response.json())
                .then(data => {
                    contacts = data;
                    localStorage.setItem('contacts', JSON.stringify(contacts));
                })
                .catch(error => console.error('Error loading initial contacts data:', error));
        }
        
        // Load finances data
        const financesData = localStorage.getItem('finances');
        if (financesData) {
            finances = JSON.parse(financesData);
        } else {
            // Load initial finances data from JSON file if localStorage is empty
            fetch('data.finances.json')
                .then(response => response.json())
                .then(data => {
                    finances = data;
                    localStorage.setItem('finances', JSON.stringify(finances));
                })
                .catch(error => console.error('Error loading initial finances data:', error));
        }
        
        // Load admin accounts data
        const adminAccountsData = localStorage.getItem('adminAccounts');
        console.log('=== ADMIN ACCOUNTS LOADING DEBUG ===');
        console.log('Raw localStorage data:', adminAccountsData);
        
        if (adminAccountsData) {
            adminAccounts = JSON.parse(adminAccountsData);
            console.log('Parsed admin accounts:', adminAccounts);
            
            // Update existing accounts with new passwords if needed
            const ceoAccount = adminAccounts.find(account => account.username === 'ceo');
            const adminAccount = adminAccounts.find(account => account.username === 'admin');
            
            console.log('Found CEO account:', ceoAccount);
            console.log('Found admin account before update:', adminAccount);
            
            if (ceoAccount && ceoAccount.password !== 'DSZ123') {
                ceoAccount.password = 'DSZ123';
                ceoAccount.role = 'ceo'; // Ensure role is set correctly
                console.log('Updated CEO password');
            }
            
            if (adminAccount && adminAccount.password !== 'Bb123') {
                adminAccount.password = 'Bb123';
                adminAccount.role = 'admin'; // Ensure role is set correctly
                console.log('Updated admin password');
            }
            
            // Add admin account if it doesn't exist
            if (!adminAccount) {
                console.log('Admin account not found, creating new one');
                adminAccounts.push({
                    id: 2,
                    fullName: 'Admin User',
                    email: 'admin@zakho-realestate.com',
                    username: 'admin',
                    password: 'Bb123',
                    role: 'admin',
                    createdAt: new Date().toISOString()
                });
            }
            
            console.log('Final admin accounts after update:', adminAccounts);
            
            // Save updated accounts back to localStorage
            localStorage.setItem('adminAccounts', JSON.stringify(adminAccounts));
        } else {
            console.log('No existing admin accounts, creating defaults');
            // Initialize with default CEO account and admin account
            adminAccounts = [
                {
                    id: 1,
                    fullName: 'Daner Burhan',
                    email: 'daner@zakho-realestate.com',
                    username: 'ceo',
                    password: 'DSZ123',
                    role: 'ceo',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 2,
                    fullName: 'Admin User',
                    email: 'admin@zakho-realestate.com',
                    username: 'admin',
                    password: 'Bb123',
                    role: 'admin',
                    createdAt: new Date().toISOString()
                }
            ];
            localStorage.setItem('adminAccounts', JSON.stringify(adminAccounts));
            console.log('Created default admin accounts:', adminAccounts);
        }
        console.log('=== ADMIN ACCOUNTS LOADING DEBUG END ===');
        
        // Load registration requests data
        const registrationRequestsData = localStorage.getItem('registrationRequests');
        if (registrationRequestsData) {
            registrationRequests = JSON.parse(registrationRequestsData);
        } else {
            registrationRequests = [];
            localStorage.setItem('registrationRequests', JSON.stringify(registrationRequests));
        }
    } catch (error) {
        console.error('Error loading data from localStorage:', error);
    }
}

// Language translations
const translations = {
    en: {
        home: "Home",
        properties: "Properties",
        view: "View",
        contact: "Contact",
        admin_register: "Registration",
        ceo_login: "CEO Login",
        hero_title: " Zakho Real Estate",
        hero_subtitle: "  We buy and sell lands and houses, and we have regular and commercial branches..",
        view_properties: "View Properties",
        find_property: "Find Your Perfect Property",
        search_placeholder: "Search by property name or location...",
        search_button: "Search",
        all_property_types: "All Property Types",
        all_locations: "All Locations",
        featured_properties: "Featured Properties",
        no_properties: "No properties available. Please add properties through the CEO dashboard.",
        property_gallery: "  View properties and details",
        photos_videos: "Photos & Videos",
        no_media: "No photos or videos available. Please add media through the CEO dashboard.",
        property_details: "Property Details",
        no_details: "No property details available. Please add properties through the CEO dashboard.",
        contact_us: "Contact Us",
        get_in_touch: "Get In Touch",
        contact_description: "Have questions about our properties or services? Reach out to our team for personalized assistance.",
        our_location: "Our Location",
        location_address: "(Kurdistan Region, Iraq) Near Garden zaxo",
        phone_number: "Phone Number",
        instagram: "Instagram",
        instagram_link: "@maktab_zakho",
        tiktok: "TikTok",
        tiktok_link: "@zakho.real.estate",
        ceo_contact: "CEO Contact",
        ceo_name: "CEO: [DANER BURHAN ]",
        our_location_map: "Our Location",
        property_details: "Property Details",
        location: "Location",
        contact_info: "Contact",
        property_type: "Property Type",
        bedrooms: "Bedrooms",
        bathrooms: "Bathrooms",
        floor: "Floor",
        description: "Description",
        photos: "Photos",
        videos: "Videos",
        view_details: "View Details",
        status: "Status",
        edit_property_title: "Edit Property Listing",
        welcome_ceo: "Welcome, Daner! Manage all your real estate properties and transactions here.",
        manage_properties: "Manage Properties",
        add_new_property: "Add New Property",
        search_properties: "Search properties by name or location...",
        name: "Name",
        price: "Price",
        type: "Type",
        actions: "Actions",
        property_transactions: "Property Transactions",
        add_transaction: "Add Transaction",
        search_transactions: "Search transactions...",
        buyer_name: "Buyer Name",
        seller_name: "Seller Name",
        buyer_phone: "Buyer Phone",
        seller_phone: "Seller Phone",
        date: "Date",
        property: "Property",
        property_number: "Property Number",
        office_work: "Office Work",
        add_contact: "Add Contact",
        search_contacts: "Search contacts...",
        mr_name: "Mr Name",
        property_value: "Property Value",
        information: "Information",
        finances_daily: "Finances Daily",
        add_record: "Add Record",
        search_finances: "Search financial records...",
        amount: "Amount",
        record_type: "Record Type",
        add_property_title: "Add New Property Listing",
        property_name: "Property Name",
        contact_phone: "Contact Phone Number",
        location_label: "Location",
        property_price: "Price ($)",
        property_type_label: "Property Type",
        select_type: "Select property type",
        house: "House",
        land: "Land",
        apartment: "Apartment",
        description_label: "Description",
        detailed_description: "Detailed description of the property",
        photos_label: "Photos",
        select_photos: "Select photos from your device (multiple files allowed)",
        videos_label: "Videos",
        select_videos: "Select videos from your device (multiple files allowed)",
        add_property: "Add Property",
        add_transaction_title: "Add New Transaction",
        seller_phone_label: "Seller Phone Number",
        transaction_date: "Date",
        property_name_label: "Property Name",
        property_number_label: "Property Number",
        add_transaction_button: "Add Transaction",
        add_contact_title: "Add New Contact",
        client_name: "Client Name",
        person_location: "Person or Location",
        add_contact_button: "Add Contact",
        add_finance_title: "Add Financial Record",
        client_name_finance: "Client Name",
        amount_label: "Amount ($)",
        property_name_finance: "Property Name",
        record_type_label: "Record Type",
        select_record_type: "Select record type",
        deposit: "Deposit",
        withdrawal: "Withdrawal",
        add_record_button: "Add Record",
        username_label: "Username",
        username_placeholder: "Enter username",
        password_label: "Password",
        password_placeholder: "Enter password",
        login_button: "Login",
        fullname_label: "Full Name",
        fullname_placeholder: "Enter your full name",
        email_label: "Email Address",
        email_placeholder: "Enter your email",
        reg_username_placeholder: "Choose a username",
        reg_password_placeholder: "Choose a password",
        confirm_password_label: "Confirm Password",
        confirm_password_placeholder: "Confirm your password",
        role_label: "Admin Role",
        register_button: "Submit Registration Request",
        close: "Close",
        any_price: "Any Price",
        any_area: "Any Area",
        ceo_dashboard: "CEO Dashboard",
        submit_registration_request_desc: "Submit a registration request to become an admin. The CEO will review and approve your request.",
        welcome_ceo_dashboard: "Welcome back, Daner! Your comprehensive real estate management hub awaits. Streamline your portfolio, track transactions, and drive success with cutting-edge tools designed for modern property professionals.",
        office_work: "Office Work",
        finances_daily: "Finances Daily",
        registration_requests: "Registration Requests",
        manage_properties: "Manage Properties",
        add_new_property: "Add New Property",
        property_transactions: "Property Transactions",
        add_transaction: "Add Transaction",
        mr_contacts: "Mr Contacts",
        financial_records: "Financial Records",
        add_contact: "Add Contact",
        add_record: "Add Record",
        pending_requests: "pending requests",
        today_visits: "Today's Visits",
        logout: "Logout",
        select_admin_role: "Select admin role",
        select_property_type: "Select property type",
        select_record_type: "Select record type",
        update_photos: "Update Photos",
        update_videos: "Update Videos",
        save_changes: "Save Changes",
        edit_transaction: "Edit Transaction",
        edit_contact: "Edit Contact",
        edit_financial_record: "Edit Financial Record",
        luxury_villa: "e.g., Luxury Villa",
        zakho_downtown: "e.g., Zakho Downtown",
        luxury_beach_villa: "e.g., Luxury Beach Villa",
        ahmad_azad: "e.g., Ahmad Azad",
        tarq_zebari: "e.g., Tarq Zebari",
        ali_barwari: "e.g., Ali Barwari",
        ahmad_bedare: "e.g., Ahmad Bedare",
        search: "Search",
        name: "Name",
        location: "Location",
        price: "Price",
        type: "Type",
        land_area: "Land m²",
        actions: "Actions",
        buyer_name: "Buyer Name",
        seller_name: "Seller Name",
        buyer_phone: "Buyer Phone",
        seller_phone: "Seller Phone",
        date: "Date",
        property: "Property",
        property_number: "Property Number",
        mr_name: "Mr Name",
        property_value: "Property Value",
        information: "Information",
        amount: "Amount",
        record_type: "Record Type",
        full_name: "Full Name",
        email_address: "Email Address",
        admin_role: "Admin Role",
        confirm_password: "Confirm Password",
        contact_phone_number: "Contact Phone Number",
        bedrooms: "Bedrooms",
        bathrooms: "Bathrooms",
        floor: "Floor",
        land_area_sqm: "Land Area (m²)",
        description: "Description",
        photos: "Photos",
        videos: "Videos",
        phone_number_text: "+9647501466346",
        transactions: "Transactions",
        property_number_label: "Property Number",
        area_up_to_100: "Up to 100 m²",
        area_100_to_150: "100 - 150 m²",
        area_200_to_300: "200 - 300 m²",
        area_300_to_400: "300 - 400 m²",
        area_400_to_2000: "400 - 2,000 m²",
        area_2000_plus: "2,000 m²+",
        price_up_to_50k: "Up to $50,000",
        price_50k_to_100k: "$50,000 - $100,000",
        price_up_to_10k: "Up to $10,000",
        price_10k_to_20k: "$10,000 - $20,000",
        price_20k_to_50k: "$20,000 - $50,000",
        price_50k_to_100k: "$50,000 - $100,000",
        price_100k_to_200k: "$100,000 - $200,000",
        price_200k_to_500k: "$200,000 - $500,000",
        price_500k_plus: "$500,000+",
        location: "Location",
        contact_info: "Contact",
        property_type: "Property Type",
        bedrooms: "Bedrooms",
        bathrooms: "Bathrooms",
        floor: "Floor",
        area: "Area",
        description: "Description",
        no_photos_videos: "No photos or videos available for this property.",

    },
    ar: {
        home: "الرئيسية",
        properties: "العقارات",
        view: "عرض",
        contact: "اتصل بنا",
        ceo_login: "دخول المدير التنفيذي",
        hero_title: "مكتب زاخو ",
        hero_subtitle: "نبيع و نشتري اراضي و منازل و في فرع عادية و تجارية         ",
        view_properties: "عرض العقارات",
        find_property: "ابحث عن العقار المثالي الخاص بك",
        search_placeholder: "ابحث باسم العقار أو الموقع...",
        search_button: "بحث",
        all_property_types: "جميع أنواع العقارات",
        all_locations: "جميع المواقع",
        featured_properties: "العقارات المميزة",
        no_properties: "لا توجد عقارات متاحة. يرجى إضافة عقارات من خلال لوحة تحكم المدير التنفيذي.",
        contact_us: "اتصل بنا",
        get_in_touch: "ابق على تواصل",
        contact_description: "هل لديك أسئلة حول عقاراتنا أو خدماتنا؟ تواصل مع فريقنا للحصول على مساعدة شخصية.",
        our_location: "موقعنا",
        location_address: "قریب روضة زاخو ، إقليم كردستان، العراق",
        phone_number: "رقم الهاتف",
        instagram: "إنستغرام",
        instagram_link: "@maktab_zakho",
        tiktok: "تيك توك",
        tiktok_link: "@zakho.real.estate",
        ceo_contact: "اتصال المدير التنفيذي",
        ceo_name: "المدير التنفيذي: [دانە ر برهان]",
        our_location_map: "موقعنا",
        property_details: "تفاصيل العقار",
        location: "الموقع",
        contact_info: "جهة الاتصال",
        property_type: "نوع العقار",
        property_gallery: "عرض العقارات والتفاصيل",
        bedrooms: "غرف النوم",
        bathrooms: "الحمامات",
        floor: "الطابق",
        description: "الوصف",
        photos: "الصور",
        videos: "الفيديوهات",
        view_details: "عرض التفاصيل",
        status: "الحالة",
        edit_property_title: "تعديل قائمة العقارات",
        welcome_ceo: "مرحباً، الم! إدارة جميع عقاراتك ومعاملاتك هنا.",
        manage_properties: "إدارة العقارات",
        add_new_property: "إضافة عقار جديد",
        search_properties: "ابحث عن العقارات باسم أو موقع...",
        name: "الاسم",
        price: "السعر",
        type: "النوع",
        actions: "الإجراءات",
        property_transactions: "معاملات العقارات",
        add_transaction: "إضافة معاملة",
        search_transactions: "ابحث عن المعاملات...",
        buyer_name: "اسم المشتري",
        seller_name: "اسم البائع",
        buyer_phone: "هاتف المشتري",
        seller_phone: "هاتف البائع",
        date: "التاريخ",
        property: "العقار",
        property_number: "رقم العقار",
        office_work: "عمل المكتب",
        add_contact: "إضافة جهة اتصال",
        search_contacts: "ابحث عن جهات الاتصال...",
        mr_name: "السيد",
        property_value: "قيمة العقار",
        information: "المعلومات",
        finances_daily: "الشؤون المالية اليومية",
        add_record: "إضافة سجل",
        search_finances: "ابحث عن السجلات المالية...",
        amount: "المبلغ",
        record_type: "نوع السجل",
        add_property_title: "إضافة قائمة عقارات جديدة",
        property_name: "اسم العقار",
        contact_phone: "رقم هاتف الاتصال",
        location_label: "الموقع",
        property_price: "السعر ($)",
        property_type_label: "نوع العقار",
        select_type: "اختر نوع العقار",
        house: "منزل",
        land: "أرض",
        apartment: "شقة",
        description_label: "الوصف",
        detailed_description: "وصف مفصل للعقار",
        photos_label: "الصور",
        select_photos: "اختر الصور من جهازك (يمكن اختيار عدة ملفات)",
        videos_label: "الفيديوهات",
        select_videos: "اختر الفيديوهات من جهازك (يمكن اختيار عدة ملفات)",
        add_property: "إضافة عقار",
        add_transaction_title: "إضافة معاملة جديدة",
        seller_phone_label: "رقم هاتف البائع",
        transaction_date: "التاريخ",
        property_name_label: "اسم العقار",
        property_number_label: "رقم العقار",
        add_transaction_button: "إضافة معاملة",
        add_contact_title: "إضافة جهة اتصال جديدة",
        client_name: "اسم العميل",
        person_location: "الشخص أو الموقع",
        add_contact_button: "إضافة جهة اتصال",
        add_finance_title: "إضافة سجل مالي",
        client_name_finance: "اسم العميل",
        amount_label: "المبلغ ($)",
        property_name_finance: "اسم العقار",
        record_type_label: "نوع السجل",
        select_record_type: "اختر نوع السجل",
        deposit: "إيداع",
        withdrawal: "سحب",
        add_record_button: "إضافة سجل",
        username_label: "اسم المستخدم",
        username_placeholder: "أدخل اسم المستخدم",
        password_label: "كلمة المرور",
        password_placeholder: "أدخل كلمة المرور",
        login_button: "تسجيل الدخول",
        close: "إغلاق",
        any_price: "أي سعر",
        any_area: "أي مساحة",
        ceo_dashboard: "لوحة تحكم المدير التنفيذي",
        submit_registration_request_desc: "قم بتقديم طلب تسجيل لتصبح مسؤولاً. سيقوم المدير التنفيذي بمراجعة الطلب والموافقة عليه.",
        welcome_ceo_dashboard: "مرحباً بك مرة أخرى، دانير! تنتظرك لوحة إدارة العقارات الشاملة الخاصة بك. بسّط محفظتك، وتتبع المعاملات، وحقق النجاح بأدوات متطورة مصممة لمحترفي العقارات الحديثين.",
        office_work: "عمل المكتب",
        finances_daily: "الشؤون المالية اليومية",
        registration_requests: "طلبات التسجيل",
        manage_properties: "إدارة العقارات",
        add_new_property: "إضافة عقار جديد",
        property_transactions: "معاملات العقارات",
        add_transaction: "إضافة معاملة",
        mr_contacts: "جهات الاتصال السيد",
        financial_records: "السجلات المالية",
        add_contact: "إضافة جهة اتصال",
        add_record: "إضافة سجل",
        pending_requests: "طلبات معلقة",
        today_visits: "زيارات اليوم",
        logout: "تسجيل الخروج",
        select_admin_role: "اختر دور المسؤول",
        select_property_type: "اختر نوع العقار",
        select_record_type: "اختر نوع السجل",
        update_photos: "تحديث الصور",
        update_videos: "تحديث الفيديوهات",
        save_changes: "حفظ التغييرات",
        edit_transaction: "تعديل المعاملة",
        edit_contact: "تعديل جهة الاتصال",
        edit_financial_record: "تعديل السجل المالي",
        luxury_villa: "مثلاً، فيلا فاخرة",
        zakho_downtown: "مثلاً، وسط مدينة زاخو",
        luxury_beach_villa: "مثلاً، فيلا شاطئية فاخرة",
        ahmad_azad: "مثلاً، أحمد عزت",
        tarq_zebari: "مثلاً، طارق زباري",
        ali_barwari: "مثلاً، علي برواري",
        ahmad_bedare: "مثلاً، أحمد بداره",
        search: "بحث",
        name: "الاسم",
        location: "الموقع",
        price: "السعر",
        type: "النوع",
        land_area: "م² الأرض",
        actions: "الإجراءات",
        buyer_name: "اسم المشتري",
        seller_name: "اسم البائع",
        buyer_phone: "هاتف المشتري",
        seller_phone: "هاتف البائع",
        date: "التاريخ",
        property: "العقار",
        property_number: "رقم العقار",
        mr_name: "السيد",
        property_value: "قيمة العقار",
        information: "المعلومات",
        amount: "المبلغ",
        record_type: "نوع السجل",
        full_name: "الاسم الكامل",
        email_address: "عنوان البريد الإلكتروني",
        admin_role: "دور المسؤول",
        confirm_password: "تأكيد كلمة المرور",
        contact_phone_number: "رقم هاتف الاتصال",
        bedrooms: "غرف النوم",
        bathrooms: "الحمامات",
        floor: "الطابق",
        land_area_sqm: "مساحة الأرض (م²)",
        description: "الوصف",
        photos: "الصور",
        videos: "الفيديوهات",
        phone_number_text: "+9647501466346",
        transactions: "المعاملات",
        property_number_label: "رقم العقار",
        area_up_to_100: "حتى 100 متر مربع",
        area_100_to_150: "100 - 150 متر مربع",
        area_200_to_300: "200 - 300 متر مربع",
        area_300_to_400: "300 - 400 متر مربع",
        area_400_to_2000: "400 - 2,000 متر مربع",
        area_2000_plus: "2,000 متر مربع+",
        price_up_to_10k: "حتى 10,000 دولار",
        price_10k_to_20k: "10,000 - 20,000 دولار",
        price_20k_to_50k: "20,000 - 50,000 دولار",
        price_50k_to_100k: "50,000 - 100,000 دولار",
        price_100k_to_200k: "100,000 - 200,000 دولار",
        price_200k_to_500k: "200,000 - 500,000 دولار",
        price_500k_plus: "500,000 دولار+",
        location: "الموقع",
        contact_info: "جهة الاتصال",
        property_type: "نوع العقار",
        bedrooms: "غرف النوم",
        bathrooms: "الحمامات",
        floor: "الطابق",
        area: "المساحة",
        description: "الوصف",
        no_photos_videos: "لا توجد صور أو فيديوهات متاحة لهذا العقار.",

    },
    ku: {
        home: "دەست پێك",
        properties: "خانووبەر",
        view: "بینین",
        contact: "پەیوەندی",
        admin_register: "تۆمارکردن",
        ceo_login: "چوونەژوورەوەی بەڕێوەبەر",
        hero_title: "نڤێسینگەها زاخو",
        hero_subtitle: "بو کرین فرۆتنا ئەردی و خانیا و گەرەکێن نورمال و بازرگانی ",
        view_properties: "بینینی خانووبەرە",
        find_property: "لێ گەریان بو خانیە",
        search_placeholder: "لێگەریان خانی یان ناڤ و نیشان   ...",
        search_button: "زڤراندن",
        all_property_types: "هەمی جورێ ئاڤاهیان  ",
        all_locations: "هەمی ناڤ و نیشان",
        featured_properties: "خانیێن دیارکری ",
        no_properties: "چ خانی نە هاتینە تومار کرن   . هیڤیدارین خانیەک زێدە بکە.",
        property_gallery: " دیار کرنا  ئاڤاهیان و پێزانینێن وان",
        photos_videos: "وێنە و ڤیدیو",
        no_media: "چ وێنە و ڤیدیو نە هاتینە تومار کرن .",
        property_details: "لیستا ئاڤاهیان ",
        no_details: "چ لیستە نە هاتینە تومارکەن.    .",
        contact_us: "پەیوەندی بمە بکە",
        get_in_touch: "پەیوەندی بگرە",
        contact_description: "        پسیارەک دەربارەی خانی یان خزمەتگوزاری؟ پەیوەندی بکە بو تیما مە دێ هاریکاریا تە یا کەسی کەین     .",
        our_location: "ناڤ و نیشان مە ",
        location_address: "زاخۆ نیزیکی باخجێ زاروکا، هەرێما کوردستان، عێراق",
        phone_number: "ژمارا موبایلێ",
        instagram: "ئینستاگرام",
        instagram_link: "@maktab_zakho",
        tiktok: "تیک تۆک",
        tiktok_link: "@zakho.real.estate",
        ceo_contact: "پەیوەندی بەڕێوەبەر",
        ceo_name: "بەڕێوەبەر: [دانەر برهان]",
        our_location_map: " ناڤ و نیشان",
        property_details: " لیستا ئاڤاهیان",
        location: "ناڤ و نیشان",
        contact_info: "پەیوەندی",
        property_type: "جۆری ئاڤاهی",
        bedrooms: "ژورا نڤستنی ",
        bathrooms: "حەمام",
        floor: "نهۆم",
        description: "پێناسە کرن",
        photos: "وێنە",
        videos: "ڤیدیو",
        view_details: "بینینی ئاڤاهیا",
        status: "دۆخ",
        edit_property_title: "دەستکاریکردنی لیستی خانووبەر",
        welcome_ceo: "بەخێربێیت دانەر! هەمی خانووبەرە و کارێن تە لڤێرێ ڤرێڤە ببە .",
        manage_properties: "رێڤەبرنا خانوبەرا",
        add_new_property: "زیدەکرنا خانوبەرا نوێ",
        search_properties: "برێکا ناڤ یان شوێن ئاڤاهی بگەرە...",
        name: "ناڤ",
        price: "نرخ",
        type: "جۆر",
        actions: "کردارەکان",
        property_transactions: "بکار ئینانا خانوبەرا",
        add_transaction: "زێدە کرنا مامەڵە",
        search_transactions: "گەریان ئاڤاهیان ...",
        buyer_name: "ناڤێ کڕیار",
        seller_name: "ناڤێ فرۆشیار",
        buyer_phone: "تەلەفۆنی کڕیار",
        seller_phone: "تەلەفۆنی فرۆشیار",
        date: "بەروار",
        property: "خانووبەر",
        property_number: "ژمارەی خانووبەر",
        office_work: "کاری ئۆفیس",
        add_contact: "زێدەکرنا پەیوەندی",
        search_contacts: "لە پەیوەندییەکان بگەڕێ...",
        mr_name: "ناوی بەڕێز",
        property_value: "نرخی خانوبەرا",
        information: "زانیاری",
        finances_daily: "دارای ڕۆژانە",
        add_record: "زێدەکرنا تۆمار",
        search_finances: "لە تۆمارە داریایا بگەڕێ...",
        amount: "چەنداتی",
        record_type: "جۆری تۆمار",
        add_property_title: "زیدەکرنا لیستا خانوبەرێن نوی",
        property_name: "ناڤێ خانوبەرا",
        contact_phone: "ژمارەی تەلەفۆنی پەیوەندی",
        location_label: "شوێن",
        property_price: "نرخ ($)",
        property_type_label: "جۆری خانووبەرە",
        select_type: "جۆری خانووبەرە هەڵبژێرە",
        house: "خانی",
        land: "ئەرد",
        apartment: "شوقە",
        description_label: "پێناسە",
        detailed_description: "پێناسەی وردی خانووبەرەکە",
        photos_label: "وێنە",
        select_photos: "وێنە لە مۆبایلا خو هەڵبژێرە (چەندین فایل ڕێگەپێدراوە)",
        videos_label: "ڤیدیو",
        select_videos: "ڤیدیو لە مۆبایلا خو هەڵبژێرە (چەندین فایل ڕێگەپێدراوە)",
        add_property: "زێدەکرنا خانوبەرا",
        add_transaction_title: "زیدە کرنا  مامەڵەی نوێ",
        seller_phone_label: "ژمارا تەلەفۆنی فرۆشیار",
        transaction_date: "بەروار",
        property_name_label: "ناڤێ خانوبەرا",
        property_number_label: "ژمارا خانووبەرە",
        add_transaction_button: "زێدەکرنا مامەڵە",
        add_contact_title: "زێدەکرنا پەیوەندیی نوی",
        client_name: "ناڤێ کڕیار",
        person_location: "کەس یان جهی",
        add_contact_button: "زێدەکرنا پەیوەندی",
        add_finance_title: "زێدەکرنا تۆماری دارایی",
        client_name_finance: "ناڤێ کڕیار",
        amount_label: "چەنداتی ($)",
        property_name_finance: "ناڤێ خانوبەرا",
        record_type_label: "جۆری تۆمار",
        select_record_type: "جۆری تۆمار هەڵبژێرە",
        deposit: "داخل کرن",
        withdrawal: "ئینانا دەر",
        add_record_button: "زێدەکرنا تۆمار",
        username_label: "ناڤێ بەکارهێنەر",
        username_placeholder: "ناڤێ بەکارهێنەر بنڤیسە",
        password_label: "ژمارا نهێنی",
        password_placeholder: "ژمارا نهێنی بنڤیسە",
        login_button: "چونا ژور",
        fullname_label: "ناڤێ سێ قولی ",
        fullname_placeholder: "ناوی تەواوت بنڤیسە",
        email_label: "ناڤ و نیشان ئیمەیڵ",
        email_placeholder: " ئیمێل بنڤیسە",
        reg_username_placeholder: "ناڤێ بەکارهێنەری بهەلبژێرە",
        reg_password_placeholder: "ژمارا نهێنی بهەلبژیرە",
        confirm_password_label: "پشت راستکرن ژمارا نهێنی",
        confirm_password_placeholder: "ژمارا نهێنی پشتڕاست بکە",
        role_label: "رولێ رێڤەبەری",
        register_button: "ڤرێکرنا داخازی تومار کر",
        close: "گرتن",
        any_price: "هەر نرخ",
        any_area: "هەر چەنداتیەک",
        ceo_dashboard: "رێڤەبەر سەرەکی",
        submit_registration_request_desc: "داخازیا تومارکرنێ فری بکە بۆ   ریڤەبربەری. رێڤەبەرێ سەرەکی داخازیا تا پشکنین بکەت و وەربگریت.",
        welcome_ceo_dashboard: "بخیرهاتی دانەر! پلاتفۆرمی رێڤەبرنا خانوبەرا چاڤەریێ دکەت. پروفایلێ خو سادە بکە، ئاڤاهیان ببینە،         .",
        office_work: "کاری ئۆفیس",
        finances_daily: "دارایی ڕۆژانە",
        registration_requests: "داواکاری تۆمارکردن",
        manage_properties: "رێڤەبرنا خانووبەر",
        add_new_property: "زێدەکرنا خانووبەری نوێ",
        property_transactions: "ئاڤاهیان خانووبەر",
        add_transaction: "زێدەکرنا ئاڤاهیان",
        mr_contacts: "پەیوەندییەکانی کەسی",
        financial_records: "تومارا دارای ",
        add_contact: "زێدەکرنا پەیوەندیا",
        add_record: " زێدەکرنا تومارا",
        pending_requests: "داواکاری چاوەڕوان",
        today_visits: "سەرەدانێت ئەڤرو",
        logout: "چونا ژدەرڤە",
        select_admin_role: "ڕۆڵی رێڤەبەری هەڵبژێرە",
        select_property_type: "جۆری خانووبەر هەڵبژێرە",
        select_record_type: "جۆری تۆمار هەڵبژێرە",
        update_photos: "نویکرنا وێنا",
        update_videos: "نویکرنا ڤیدیو",
        save_changes: "سەیڤ کرنا داتایا",
        edit_transaction: "دەستکاری ئاڤاهی",
        edit_contact: "دەستکاری پەیوەندی",
        edit_financial_record: "دەستکاری تۆماری دارایی",
        luxury_villa: "نموونە، ڤیلا مەزن",
        zakho_downtown: "نموونە، ناڤەندا  زاخۆ",
        luxury_beach_villa: "نموونە، ڤیلا شاوێنی دەریا",
        ahmad_azad: "نموونە، ئەحمەد ئازاد",
        tarq_zebari: "نموونە، تارق زەباری",
        ali_barwari: "نموونە، عەلی بارواری",
        ahmad_bedare: "نموونە، ئەحمەد بەدارە",
        search: "گەڕان",
        name: "ناو",
        location: "جه",
        price: "نرخ",
        type: "جۆر",
        land_area: "م² ئەرد",
        actions: "کردارەکان",
        buyer_name: "ناڤێ کڕیار",
        seller_name: "ناڤێ فرۆشیار",
        buyer_phone: "تلەفۆونا کڕیار",
        seller_phone: "تلەفونا فرۆشیار",
        date: "بەروار",
        property: "خانووبەر",
        property_number: "ژمارا خانووبەر",
        mr_name: "مستر",
        property_value: "نرخی خانووبەر",
        information: "زانیاری",
        amount: "چەنداتی",
        record_type: "جۆری تۆمار",
        full_name: "ناڤێ سێ قولی ",
        email_address: "ناڤونیشان ئیمەیڵ",
        admin_role: "ڕۆڵی رێڤەبری",
        confirm_password: "پشتراستکرنا نهێنی",
        contact_phone_number: "ژمارا تەلەفۆنی پەیوەندی",
        bedrooms: "ژووری نڤستةی",
        bathrooms: "حەمام",
        floor: "نھۆم",
        land_area_sqm: "ڕووبەری ئەرد (م²)",
        description: "پێناسە",
        photos: "وێنە",
        videos: "ڤیدیو",
        phone_number_text: "+9647501466346",
        transactions: "مامەڵەکان",
        property_number_label: "ژمارا خانووبەر",
        area_up_to_100: "ژ ١٠٠ م²",
        area_100_to_150: "١٠٠ - ١٥٠ م²",
        area_200_to_300: "٢٠٠ - ٣٠٠ م²",
        area_300_to_400: "٣٠٠ - ٤٠٠ م²",
        area_400_to_2000: "٤٠٠ - ٢,٠٠٠ م²",
        area_2000_plus: "٢,٠٠٠ م²+",
        price_up_to_10k: "تا ١٠,٠٠٠ دۆلار",
        price_10k_to_20k: "١٠,٠٠٠ - ٢٠,٠٠٠ دۆلار",
        price_20k_to_50k: "٢٠,٠٠٠ - ٥٠,٠٠٠ دۆلار",
        price_50k_to_100k: "٥٠,٠٠٠ - ١٠٠,٠٠٠ دۆلار",
        price_100k_to_200k: "١٠٠,٠٠٠ - ٢٠٠,٠٠٠ دۆلار",
        price_200k_to_500k: "٢٠٠,٠٠٠ - ٥٠٠,٠٠٠ دۆلار",
        price_500k_plus: "٥٠٠,٠٠٠ دۆلار+",
        location: "جهێ",
        contact_info: "پەیوەندی",
        property_type: "جۆری ئاڤاهی",
        bedrooms: "ژوورا نڤستنی",
        bathrooms: "حەمام",
        floor: "نهۆم",
        area: "ڕووبەر",
        description: "پێناسە کرن",
        no_photos_videos: "چ وێنە و ڤیدیو نە هاتینە تومار کرن بۆ ئەم خانیە.",

    }
};

// Current language
let currentLang = 'en';

// Function to change language
function changeLanguage(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;
    
    // Update all elements with data-lang-text attribute
    document.querySelectorAll('[data-lang-text]').forEach(element => {
        const key = element.getAttribute('data-lang-text');
        if (translations[lang] && translations[lang][key]) {
            if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                if (element.hasAttribute('placeholder')) {
                    element.placeholder = translations[lang][key];
                } else {
                    element.value = translations[lang][key];
                }
            } else if (element.tagName === 'OPTION') {
                element.textContent = translations[lang][key];
            } else {
                element.textContent = translations[lang][key];
            }
        }
    });
    
    // Update placeholder texts for search inputs
    const searchInputs = [
        { id: 'search-input', key: 'search_placeholder' },
        { id: 'property-search', key: 'search_properties' },
        { id: 'transaction-search', key: 'search_transactions' },
        { id: 'contact-search', key: 'search_contacts' },
        { id: 'finance-search', key: 'search_finances' }
    ];
    
    searchInputs.forEach(input => {
        const element = document.getElementById(input.id);
        if (element) {
            element.placeholder = translations[lang][input.key];
        }
    });
    
    // Update form labels and placeholders
    updateFormTexts(lang);
    
    // Update modal close buttons
    document.querySelectorAll('.close, .close-login, .close-dashboard, .close-add-property, .close-add-transaction, .close-add-contact, .close-add-finance, .close-edit-property, .close-edit-transaction, .close-edit-contact, .close-edit-finance').forEach(button => {
        button.textContent = translations[lang].close;
    });
    
    // Update page titles and headings
    updatePageContent(lang);
    
    // Update dashboard content
    updateDashboardContent(lang);
    
    // Update table headers
    updateTableHeaders(lang);
    
    // Refresh property cards to update View Details text
    loadProperties();
    loadViewSection();
}

// Function to update page content
function updatePageContent(lang) {
    // Update hero section
    const heroTitle = document.querySelector('.hero-content h2');
    const heroSubtitle = document.querySelector('.hero-content p');
    const viewPropertiesBtn = document.querySelector('.hero-content .btn-primary');
    
    if (heroTitle) heroTitle.textContent = translations[lang].hero_title;
    if (heroSubtitle) heroSubtitle.textContent = translations[lang].hero_subtitle;
    if (viewPropertiesBtn) viewPropertiesBtn.innerHTML = `<i class="fas fa-home"></i> ${translations[lang].view_properties}`;
    
    // Update search section
    const searchSectionTitle = document.querySelector('.search-section h2');
    const searchBtn = document.querySelector('#search-btn');
    
    if (searchSectionTitle) searchSectionTitle.textContent = translations[lang].find_property;
    if (searchBtn) searchBtn.innerHTML = `<i class="fas fa-search"></i> ${translations[lang].search_button}`;
    
    // Update properties section
    const propertiesSectionTitle = document.querySelector('.properties-section h2');
    const noPropertiesText = document.querySelector('.no-properties');
    
    if (propertiesSectionTitle) propertiesSectionTitle.textContent = translations[lang].featured_properties;
    if (noPropertiesText) noPropertiesText.textContent = translations[lang].no_properties;
    
    // Update contact section
    const contactSectionTitle = document.querySelector('#contact h2');
    const getInTouchTitle = document.querySelector('.contact-info h3');
    const contactDescription = document.querySelector('.contact-info p');
    const contactMapTitle = document.querySelector('.contact-map h3');
    
    if (contactSectionTitle) contactSectionTitle.textContent = translations[lang].contact_us;
    if (getInTouchTitle) getInTouchTitle.textContent = translations[lang].get_in_touch;
    if (contactDescription) contactDescription.textContent = translations[lang].contact_description;
    if (contactMapTitle) contactMapTitle.textContent = translations[lang].our_location_map;
    
    // Update contact details
    const contactItems = document.querySelectorAll('.contact-item h4');
    const contactParagraphs = document.querySelectorAll('.contact-item p');
    
    if (contactItems.length >= 5) {
        contactItems[0].textContent = translations[lang].our_location;
        contactItems[1].textContent = translations[lang].phone_number;
        contactItems[2].textContent = translations[lang].instagram;
        contactItems[3].textContent = translations[lang].tiktok;
        contactItems[4].textContent = translations[lang].ceo_contact;
    }
    
    if (contactParagraphs.length >= 5) {
        contactParagraphs[0].textContent = translations[lang].location_address;
        // Update phone number link
        contactParagraphs[1].innerHTML = `<a href="tel:+9647501466346" style="color: #555; text-decoration: none;" data-lang-text="phone_number_text">+9647501466346</a>`;
        // Update Instagram link (it's the 3rd paragraph, index 2)
        const instagramLink = document.querySelector('.contact-item:nth-child(3) a[data-lang-text="instagram_link"]');
        if (instagramLink) {
            instagramLink.textContent = translations[lang].instagram_link;
        }
        // Update TikTok link (it's the 4th paragraph, index 3)
        const tiktokLink = document.querySelector('.contact-item:nth-child(4) a[data-lang-text="tiktok_link"]');
        if (tiktokLink) {
            tiktokLink.textContent = translations[lang].tiktok_link;
        }
        contactParagraphs[4].textContent = translations[lang].ceo_name;
    }
}

// Function to update dashboard content
function updateDashboardContent(lang) {
    // Update dashboard title
    const dashboardTitle = document.querySelector('.dashboard h2');
    if (dashboardTitle) {
        dashboardTitle.innerHTML = `<i class="fas fa-tachometer-alt"></i> ${translations[lang].welcome_ceo}`;
    }
    
    // Update navigation buttons
    const navButtons = document.querySelectorAll('.nav-btn');

    if (navButtons.length >= 4) {
        navButtons[0].innerHTML = `<i class="fas fa-home"></i> ${translations[lang].manage_properties}`;
        navButtons[1].innerHTML = `<i class="fas fa-exchange-alt"></i> ${translations[lang].property_transactions}`;
        navButtons[2].innerHTML = `<i class="fas fa-address-book"></i> ${translations[lang].office_work}`;
        navButtons[3].innerHTML = `<i class="fas fa-chart-line"></i> ${translations[lang].finances_daily}`;
    }
    
    // Update dashboard headers
    const propertiesHeader = document.querySelector('#properties-tab .dashboard-header h3');
    const propertiesAddBtn = document.querySelector('#properties-tab .dashboard-header button');
    const transactionsHeader = document.querySelector('#transactions-tab .dashboard-header h3');
    const transactionsAddBtn = document.querySelector('#transactions-tab .dashboard-header button');
    const contactsHeader = document.querySelector('#contacts-tab .dashboard-header h3');
    const contactsAddBtn = document.querySelector('#contacts-tab .dashboard-header button');
    const financesHeader = document.querySelector('#finances-tab .dashboard-header h3');
    const financesAddBtn = document.querySelector('#finances-tab .dashboard-header button');
    
    if (propertiesHeader) propertiesHeader.innerHTML = `<i class="fas fa-home"></i> ${translations[lang].manage_properties}`;
    if (propertiesAddBtn) propertiesAddBtn.innerHTML = `<i class="fas fa-plus"></i> ${translations[lang].add_new_property}`;
    if (transactionsHeader) transactionsHeader.innerHTML = `<i class="fas fa-exchange-alt"></i> ${translations[lang].property_transactions}`;
    if (transactionsAddBtn) transactionsAddBtn.innerHTML = `<i class="fas fa-plus"></i> ${translations[lang].add_transaction}`;
    if (contactsHeader) contactsHeader.innerHTML = `<i class="fas fa-address-book"></i> ${translations[lang].office_work}`;
    if (contactsAddBtn) contactsAddBtn.innerHTML = `<i class="fas fa-plus"></i> ${translations[lang].add_contact}`;
    if (financesHeader) financesHeader.innerHTML = `<i class="fas fa-chart-line"></i> ${translations[lang].finances_daily}`;
    if (financesAddBtn) financesAddBtn.innerHTML = `<i class="fas fa-plus"></i> ${translations[lang].add_record}`;
}

// Function to update table headers
function updateTableHeaders(lang) {
    // Update properties table headers
    const propertyHeaders = document.querySelectorAll('#properties-table th');
    if (propertyHeaders.length >= 5) {
        propertyHeaders[0].textContent = translations[lang].name;
        propertyHeaders[1].textContent = translations[lang].location;
        propertyHeaders[2].textContent = translations[lang].price;
        propertyHeaders[3].textContent = translations[lang].type;
        propertyHeaders[4].textContent = translations[lang].actions;
    }
    
    // Update transactions table headers (if visible)
    const transactionHeaders = document.querySelectorAll('#transactions-tab table th');
    if (transactionHeaders.length >= 9) {
        transactionHeaders[0].textContent = translations[lang].buyer_name;
        transactionHeaders[1].textContent = translations[lang].seller_name;
        transactionHeaders[2].textContent = translations[lang].buyer_phone;
        transactionHeaders[3].textContent = translations[lang].seller_phone;
        transactionHeaders[4].textContent = translations[lang].price;
        transactionHeaders[5].textContent = translations[lang].date;
        transactionHeaders[6].textContent = translations[lang].property;
        transactionHeaders[7].textContent = translations[lang].property_number;
        transactionHeaders[8].textContent = translations[lang].actions;
    }
    
    // Update contacts table headers (if visible)
    const contactHeaders = document.querySelectorAll('#contacts-tab table th');
    if (contactHeaders.length >= 4) {
        contactHeaders[0].textContent = translations[lang].mr_name;
        contactHeaders[1].textContent = translations[lang].property_value;
        contactHeaders[2].textContent = translations[lang].information;
        contactHeaders[3].textContent = translations[lang].actions;
    }
    
    // Update finances table headers (if visible)
    const financeHeaders = document.querySelectorAll('#finances-tab table th');
    if (financeHeaders.length >= 6) {
        financeHeaders[0].textContent = translations[lang].mr_name;
        financeHeaders[1].textContent = translations[lang].amount;
        financeHeaders[2].textContent = translations[lang].date;
        financeHeaders[3].textContent = translations[lang].property;
        financeHeaders[4].textContent = translations[lang].record_type;
        financeHeaders[5].textContent = translations[lang].actions;
    }
}

// Function to update form texts
function updateFormTexts(lang) {
    // Login Form
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        const usernameLabel = document.querySelector('[for="username"]');
        const passwordLabel = document.querySelector('[for="password"]');
        const loginButton = loginForm.querySelector('button');
        
        if (usernameLabel) usernameLabel.textContent = translations[lang].username_label;
        if (passwordLabel) passwordLabel.textContent = translations[lang].password_label;
        if (loginButton) loginButton.innerHTML = `<i class="fas fa-sign-in-alt"></i> ${translations[lang].login_button}`;
        
        // Update placeholders
        const usernameInput = document.getElementById('username');
        const passwordInput = document.getElementById('password');
        
        if (usernameInput) usernameInput.placeholder = translations[lang].username_placeholder;
        if (passwordInput) passwordInput.placeholder = translations[lang].password_placeholder;
    }
    
    // Property type filter
    const propertyTypeFilter = document.getElementById('property-type-filter');
    if (propertyTypeFilter) {
        const options = propertyTypeFilter.querySelectorAll('option');
        if (options.length >= 4) {
            options[0].textContent = translations[lang].all_property_types || 'All Property Types';
            options[1].textContent = translations[lang].house || 'House';
            options[2].textContent = translations[lang].apartment || 'Apartment';
            options[3].textContent = translations[lang].land || 'Land';
        }
    }
    
    // Location filter
    const locationFilter = document.getElementById('location-filter');
    if (locationFilter) {
        const firstOption = locationFilter.querySelector('option');
        if (firstOption) {
            firstOption.textContent = translations[lang].all_locations || 'All Locations';
        }
    }
    
    // Price filter
    const priceFilter = document.getElementById('price-filter');
    if (priceFilter) {
        const priceOptions = priceFilter.querySelectorAll('option');
        if (priceOptions.length >= 9) {
            priceOptions[0].textContent = translations[lang].any_price;
            priceOptions[1].textContent = translations[lang].price_up_to_10k;
            priceOptions[2].textContent = translations[lang].price_10k_to_20k;
            priceOptions[3].textContent = translations[lang].price_20k_to_50k;
            priceOptions[4].textContent = translations[lang].price_50k_to_100k;
            priceOptions[5].textContent = translations[lang].price_100k_to_200k;
            priceOptions[6].textContent = translations[lang].price_200k_to_500k;
            priceOptions[7].textContent = translations[lang].price_500k_plus;
        }
    }
    
    // Area filter
    const areaFilter = document.getElementById('area-filter');
    if (areaFilter) {
        const areaOptions = areaFilter.querySelectorAll('option');
        if (areaOptions.length >= 7) {
            areaOptions[0].textContent = translations[lang].any_area;
            areaOptions[1].textContent = translations[lang].area_up_to_100;
            areaOptions[2].textContent = translations[lang].area_100_to_150;
            areaOptions[3].textContent = translations[lang].area_200_to_300;
            areaOptions[4].textContent = translations[lang].area_300_to_400;
            areaOptions[5].textContent = translations[lang].area_400_to_2000;
            areaOptions[6].textContent = translations[lang].area_2000_plus;
        }
    }
    
    // Add Property Form
    const addPropertyForm = document.getElementById('add-property-form');
    if (addPropertyForm) {
        document.querySelector('#add-property-modal h2').innerHTML = `<i class="fas fa-home"></i> ${translations[lang].add_property_title}`;
        
        const labels = [
            { selector: '[for="property-name"]', key: 'property_name' },
            { selector: '[for="property-phone"]', key: 'contact_phone' },
            { selector: '[for="property-place"]', key: 'location_label' },
            { selector: '[for="property-price"]', key: 'property_price' },
            { selector: '[for="property-type"]', key: 'property_type_label' },
            { selector: '[for="property-bedrooms"]', key: 'bedrooms' },
            { selector: '[for="property-bathrooms"]', key: 'bathrooms' },
            { selector: '[for="property-floor"]', key: 'floor' },
            { selector: '[for="property-description"]', key: 'description_label' },
            { selector: '[for="property-photos"]', key: 'photos_label' },
            { selector: '[for="property-videos"]', key: 'videos_label' }
        ];
        
        labels.forEach(item => {
            const element = document.querySelector(item.selector);
            if (element) element.textContent = translations[lang][item.key];
        });
        
        // Update select options
        const propertyTypeSelect = document.getElementById('property-type');
        if (propertyTypeSelect) {
            const options = propertyTypeSelect.querySelectorAll('option');
            if (options.length >= 4) {
                options[0].textContent = translations[lang].select_type;
                options[1].textContent = translations[lang].house;
                options[2].textContent = translations[lang].land;
                options[3].textContent = translations[lang].apartment;
            }
        }
        
        // Update description placeholder
        const descriptionInput = document.getElementById('property-description');
        if (descriptionInput) descriptionInput.placeholder = translations[lang].detailed_description;
        
        // Update file input descriptions
        const photosDescription = document.querySelector('#property-photos + small');
        const videosDescription = document.querySelector('#property-videos + small');
        
        if (photosDescription) photosDescription.textContent = translations[lang].select_photos;
        if (videosDescription) videosDescription.textContent = translations[lang].select_videos;
        
        // Update submit button
        const submitButton = addPropertyForm.querySelector('button[type="submit"]');
        if (submitButton) submitButton.innerHTML = `<i class="fas fa-plus"></i> ${translations[lang].add_property}`;
    }
    
    // Add Transaction Form
    const addTransactionForm = document.getElementById('add-transaction-form');
    if (addTransactionForm) {
        document.querySelector('#add-transaction-modal h2').innerHTML = `<i class="fas fa-exchange-alt"></i> ${translations[lang].add_transaction_title}`;
        
        const labels = [
            { selector: '[for="buyer-name"]', key: 'buyer_name' },
            { selector: '[for="seller-name"]', key: 'seller_name' },
            { selector: '[for="buyer-phone"]', key: 'buyer_phone' },
            { selector: '[for="seller-phone"]', key: 'seller_phone_label' },
            { selector: '[for="transaction-price"]', key: 'amount_label' },
            { selector: '[for="transaction-date"]', key: 'transaction_date' },
            { selector: '[for="property-name-transaction"]', key: 'property_name_label' },
            { selector: '[for="property-number-place"]', key: 'property_number_label' }
        ];
        
        labels.forEach(item => {
            const element = document.querySelector(item.selector);
            if (element) element.textContent = translations[lang][item.key];
        });
        
        // Update submit button
        const submitButton = addTransactionForm.querySelector('button[type="submit"]');
        if (submitButton) submitButton.innerHTML = `<i class="fas fa-plus"></i> ${translations[lang].add_transaction_button}`;
    }
    
    // Add Contact Form
    const addContactForm = document.getElementById('add-contact-form');
    if (addContactForm) {
        document.querySelector('#add-contact-modal h2').innerHTML = `<i class="fas fa-address-book"></i> ${translations[lang].add_contact_title}`;
        
        const labels = [
            { selector: '[for="contact-name"]', key: 'client_name' },
            { selector: '[for="contact-price"]', key: 'property_value' },
            { selector: '[for="contact-bank"]', key: 'person_location' }
        ];
        
        labels.forEach(item => {
            const element = document.querySelector(item.selector);
            if (element) element.textContent = translations[lang][item.key];
        });
        
        // Update submit button
        const submitButton = addContactForm.querySelector('button[type="submit"]');
        if (submitButton) submitButton.innerHTML = `<i class="fas fa-plus"></i> ${translations[lang].add_contact_button}`;
    }
    
    // Add Finance Form
    const addFinanceForm = document.getElementById('add-finance-form');
    if (addFinanceForm) {
        document.querySelector('#add-finance-modal h2').innerHTML = `<i class="fas fa-chart-line"></i> ${translations[lang].add_finance_title}`;
        
        const labels = [
            { selector: '[for="finance-name"]', key: 'client_name_finance' },
            { selector: '[for="finance-price"]', key: 'amount_label' },
            { selector: '[for="finance-date"]', key: 'transaction_date' },
            { selector: '[for="property-name-finance"]', key: 'property_name_finance' },
            { selector: '[for="finance-type"]', key: 'record_type_label' }
        ];
        
        labels.forEach(item => {
            const element = document.querySelector(item.selector);
            if (element) element.textContent = translations[lang][item.key];
        });
        
        // Update select options
        const financeTypeSelect = document.getElementById('finance-type');
        if (financeTypeSelect) {
            const options = financeTypeSelect.querySelectorAll('option');
            if (options.length >= 3) {
                options[0].textContent = translations[lang].select_record_type;
                options[1].textContent = translations[lang].deposit;
                options[2].textContent = translations[lang].withdrawal;
            }
        }
        
        // Update submit button
        const submitButton = addFinanceForm.querySelector('button[type="submit"]');
        if (submitButton) submitButton.innerHTML = `<i class="fas fa-plus"></i> ${translations[lang].add_record_button}`;
    }
    
    // Edit Property Form
    const editPropertyForm = document.getElementById('edit-property-form');
    if (editPropertyForm) {
        document.querySelector('#edit-property-modal h2').innerHTML = `<i class="fas fa-home"></i> ${translations[lang].edit_property_title}`;
        
        const labels = [
            { selector: '[for="edit-property-name"]', key: 'property_name' },
            { selector: '[for="edit-property-phone"]', key: 'contact_phone' },
            { selector: '[for="edit-property-place"]', key: 'location_label' },
            { selector: '[for="edit-property-price"]', key: 'property_price' },
            { selector: '[for="edit-property-type"]', key: 'property_type_label' },
            { selector: '[for="edit-property-bedrooms"]', key: 'bedrooms' },
            { selector: '[for="edit-property-bathrooms"]', key: 'bathrooms' },
            { selector: '[for="edit-property-floor"]', key: 'floor' },
            { selector: '[for="edit-property-description"]', key: 'description_label' },
            { selector: '[for="edit-property-photos"]', key: 'photos_label' },
            { selector: '[for="edit-property-videos"]', key: 'videos_label' }
        ];
        
        labels.forEach(item => {
            const element = document.querySelector(item.selector);
            if (element) element.textContent = translations[lang][item.key];
        });
        
        // Update submit button
        const submitButton = editPropertyForm.querySelector('button[type="submit"]');
        if (submitButton) submitButton.innerHTML = `<i class="fas fa-save"></i> ${translations[lang].add_property}`;
    }
    
    // Edit Transaction Form
    const editTransactionForm = document.getElementById('edit-transaction-form');
    if (editTransactionForm) {
        document.querySelector('#edit-transaction-modal h2').innerHTML = `<i class="fas fa-exchange-alt"></i> ${translations[lang].add_transaction_title}`;
        
        const labels = [
            { selector: '[for="edit-buyer-name"]', key: 'buyer_name' },
            { selector: '[for="edit-seller-name"]', key: 'seller_name' },
            { selector: '[for="edit-buyer-phone"]', key: 'buyer_phone' },
            { selector: '[for="edit-seller-phone"]', key: 'seller_phone_label' },
            { selector: '[for="edit-transaction-price"]', key: 'amount_label' },
            { selector: '[for="edit-transaction-date"]', key: 'transaction_date' },
            { selector: '[for="edit-property-name-transaction"]', key: 'property_name_label' },
            { selector: '[for="edit-property-number-place"]', key: 'property_number_label' }
        ];
        
        labels.forEach(item => {
            const element = document.querySelector(item.selector);
            if (element) element.textContent = translations[lang][item.key];
        });
        
        // Update submit button
        const submitButton = editTransactionForm.querySelector('button[type="submit"]');
        if (submitButton) submitButton.innerHTML = `<i class="fas fa-save"></i> ${translations[lang].add_transaction_button}`;
    }
    
    // Edit Contact Form
    const editContactForm = document.getElementById('edit-contact-form');
    if (editContactForm) {
        document.querySelector('#edit-contact-modal h2').innerHTML = `<i class="fas fa-address-book"></i> ${translations[lang].add_contact_title}`;
        
        const labels = [
            { selector: '[for="edit-contact-name"]', key: 'client_name' },
            { selector: '[for="edit-contact-price"]', key: 'property_value' },
            { selector: '[for="edit-contact-bank"]', key: 'person_location' }
        ];
        
        labels.forEach(item => {
            const element = document.querySelector(item.selector);
            if (element) element.textContent = translations[lang][item.key];
        });
        
        // Update submit button
        const submitButton = editContactForm.querySelector('button[type="submit"]');
        if (submitButton) submitButton.innerHTML = `<i class="fas fa-save"></i> ${translations[lang].add_contact_button}`;
    }
    
    // Edit Finance Form
    const editFinanceForm = document.getElementById('edit-finance-form');
    if (editFinanceForm) {
        document.querySelector('#edit-finance-modal h2').innerHTML = `<i class="fas fa-chart-line"></i> ${translations[lang].add_finance_title}`;
        
        const labels = [
            { selector: '[for="edit-finance-name"]', key: 'client_name_finance' },
            { selector: '[for="edit-finance-price"]', key: 'amount_label' },
            { selector: '[for="edit-finance-date"]', key: 'transaction_date' },
            { selector: '[for="edit-property-name-finance"]', key: 'property_name_finance' },
            { selector: '[for="edit-finance-type"]', key: 'record_type_label' }
        ];
        
        labels.forEach(item => {
            const element = document.querySelector(item.selector);
            if (element) element.textContent = translations[lang][item.key];
        });
        
        // Update select options
        const financeTypeSelect = document.getElementById('edit-finance-type');
        if (financeTypeSelect) {
            const options = financeTypeSelect.querySelectorAll('option');
            if (options.length >= 3) {
                options[0].textContent = translations[lang].select_record_type;
                options[1].textContent = translations[lang].deposit;
                options[2].textContent = translations[lang].withdrawal;
            }
        }
        
        // Update submit button
        const submitButton = editFinanceForm.querySelector('button[type="submit"]');
        if (submitButton) submitButton.innerHTML = `<i class="fas fa-save"></i> ${translations[lang].add_record_button}`;
    }
}

// DOM Elements
const propertyModal = document.getElementById('property-modal');
const loginModal = document.getElementById('login-modal');
const registerModal = document.getElementById('register-modal');
const dashboardModal = document.getElementById('dashboard-modal');
const addPropertyModal = document.getElementById('add-property-modal');
const addTransactionModal = document.getElementById('add-transaction-modal');
const addContactModal = document.getElementById('add-contact-modal');
const addFinanceModal = document.getElementById('add-finance-modal');
const editPropertyModal = document.getElementById('edit-property-modal');
const editTransactionModal = document.getElementById('edit-transaction-modal');
const editContactModal = document.getElementById('edit-contact-modal');
const editFinanceModal = document.getElementById('edit-finance-modal');

// Close buttons
const closeButtons = document.querySelectorAll('.close, .close-login, .close-register, .close-dashboard, .close-add-property, .close-add-transaction, .close-add-contact, .close-add-finance, .close-edit-property, .close-edit-transaction, .close-edit-contact, .close-edit-finance');

// Event Listeners
document.addEventListener('DOMContentLoaded', async function() {
    // Track daily visit when page loads
    trackDailyVisit();
    
    // Load data from localStorage
    await loadDataFromLocalStorage();
    
    // Load View section for everyone (public access)
    loadViewSection();
    const viewSection = document.getElementById('view');
    if (viewSection) viewSection.style.display = 'block';
    
    // Load properties for the main properties section (hidden by default)
    loadProperties();
    
    // Note: Properties section is only visible after login
    
    // Set initial language
    changeLanguage('en');
    
    // Navigation
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // Login link event listener
    const loginLink = document.getElementById('login-link');
    if (loginLink) {
        loginLink.addEventListener('click', function(e) {
            e.preventDefault();
            loginModal.style.display = 'block';
        });
    }
    
    // Register link event listener
    const registerLink = document.getElementById('register-link');
    if (registerLink) {
        registerLink.addEventListener('click', function(e) {
            e.preventDefault();
            registerModal.style.display = 'block';
        });
    }
    

    

    

    

    

    

    

    

    

    

    
    // Helper function to show notifications
    function showNotification(title, message, type) {
        const notification = document.createElement('div');
        const colors = {
            success: { bg: 'linear-gradient(135deg, #4CAF50, #2E7D32)', shadow: 'rgba(76, 175, 80, 0.3)' },
            error: { bg: 'linear-gradient(135deg, #f44336, #d32f2f)', shadow: 'rgba(244, 67, 54, 0.3)' },
            info: { bg: 'linear-gradient(135deg, #2196F3, #1976D2)', shadow: 'rgba(33, 150, 243, 0.3)' }
        };
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${colors[type].bg};
            color: white;
            padding: 16px 24px;
            border-radius: 12px;
            box-shadow: 0 8px 24px ${colors[type].shadow};
            z-index: 10000;
            font-weight: 600;
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.2);
            max-width: 350px;
            animation: slideIn 0.3s ease;
        `;
        
        notification.innerHTML = `
            <div style="font-size: 1.1rem; margin-bottom: 4px;">${title}</div>
            <div style="font-size: 0.9rem; opacity: 0.9;">${message}</div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideOut 0.3s ease';
                setTimeout(() => notification.remove(), 300);
            }
        }, 4000);
    }
    
    // Helper function to copy text to clipboard
    function copyToClipboard(text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(() => {
                showNotification('✅ Copied!', 'File path copied to clipboard', 'success');
            }).catch(() => {
                fallbackCopy(text);
            });
        } else {
            fallbackCopy(text);
        }
    }
    
    function fallbackCopy(text) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.select();
        try {
            document.execCommand('copy');
            showNotification('✅ Copied!', 'File path copied to clipboard', 'success');
        } catch (err) {
            showNotification('❌ Copy Failed', 'Unable to copy to clipboard', 'error');
        }
        document.body.removeChild(textArea);
    }
    

    
    // Modal close buttons
    closeButtons.forEach(button => {
        button.addEventListener('click', function() {
            propertyModal.style.display = 'none';
            loginModal.style.display = 'none';
            registerModal.style.display = 'none';
            dashboardModal.style.display = 'none';
            addPropertyModal.style.display = 'none';
            addTransactionModal.style.display = 'none';
            addContactModal.style.display = 'none';
            addFinanceModal.style.display = 'none';
            editPropertyModal.style.display = 'none';
            editTransactionModal.style.display = 'none';
            editContactModal.style.display = 'none';
            editFinanceModal.style.display = 'none';
        });
    });

    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target === propertyModal) {
            propertyModal.style.display = 'none';
        }
        if (event.target === loginModal) {
            loginModal.style.display = 'none';
        }
        if (event.target === registerModal) {
            registerModal.style.display = 'none';
        }
        if (event.target === dashboardModal) {
            dashboardModal.style.display = 'none';
        }
        if (event.target === addPropertyModal) {
            addPropertyModal.style.display = 'none';
        }
        if (event.target === addTransactionModal) {
            addTransactionModal.style.display = 'none';
        }
        if (event.target === addContactModal) {
            addContactModal.style.display = 'none';
        }
        if (event.target === addFinanceModal) {
            addFinanceModal.style.display = 'none';
        }
        if (event.target === editPropertyModal) {
            editPropertyModal.style.display = 'none';
        }
        if (event.target === editTransactionModal) {
            editTransactionModal.style.display = 'none';
        }
        if (event.target === editContactModal) {
            editContactModal.style.display = 'none';
        }
        if (event.target === editFinanceModal) {
            editFinanceModal.style.display = 'none';
        }
    });
    
    // Login form
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const username = document.getElementById('username').value.trim();
            const password = document.getElementById('password').value.trim();
            
            console.log('=== LOGIN DEBUG START ===');
            console.log('Login attempt with:', { username, password });
            console.log('Total admin accounts:', adminAccounts.length);
            console.log('Available accounts:', adminAccounts.map(acc => ({ username: acc.username, password: acc.password, role: acc.role })));
            
            // Check against registered admin accounts
            const admin = adminAccounts.find(account => 
                account.username === username && account.password === password
            );
            
            console.log('Found admin:', admin);
            console.log('=== LOGIN DEBUG END ===');
            
            if (admin) {
                // Store current user
                currentUser = admin;
                
                loginModal.style.display = 'none';
                dashboardModal.style.display = 'block';
                // Load data from localStorage before loading dashboard data
                await loadDataFromLocalStorage();
                
                // Small delay to ensure DOM is ready, then load dashboard
                setTimeout(() => {
                    loadDashboardData();
                    // Refresh property displays to show names for logged-in users
                    loadViewSection();
                    loadProperties();
                    // Ensure navigation is properly set up after dashboard loads
                    setupDashboardNavigation();
                }, 100);
                
                // Update daily visits notification
                updateDailyVisitsNotification();
                
                // Show Properties section for logged-in users (CEO and admin only)
                const propertiesSection = document.getElementById('properties');
                const propertiesNav = document.getElementById('properties-nav');
                
                if (propertiesSection) propertiesSection.style.display = 'block';
                if (propertiesNav) propertiesNav.style.display = 'block';
                
                // Show the View section for all logged-in users (admin and CEO)
                const viewSection = document.getElementById('view');
                if (viewSection) {
                    viewSection.style.display = 'block';
                    loadViewSection();
                }
                
                // Load properties data for the Properties section
                loadProperties();
                
                // Update welcome message with admin's name
                const welcomeMessage = document.querySelector('#dashboard-modal p');
                if (welcomeMessage) {
                    welcomeMessage.innerHTML = `Welcome back, ${admin.fullName}! Your comprehensive real estate management hub awaits. Streamline your portfolio, track transactions, and drive success with cutting-edge tools designed for modern property professionals.`;
                }
                
                // Configure dashboard based on user role
                configureDashboardAccess(admin);
            } else {
                alert('Invalid credentials. Please try again.');
            }
        });
    }
    
    // Search functionality for public properties
    const searchBtn = document.getElementById('search-btn');
    const searchInput = document.getElementById('search-input');
    const propertyTypeFilter = document.getElementById('property-type-filter');
    const locationFilter = document.getElementById('location-filter');
    const priceFilter = document.getElementById('price-filter');
    const areaFilter = document.getElementById('area-filter');

    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', function() {
            searchProperties(searchInput.value);
        });

        searchInput.addEventListener('keyup', function(e) {
            if (e.key === 'Enter') {
                searchProperties(searchInput.value);
            }
        });
    }

    // Add event listeners for all filters
    if (propertyTypeFilter) {
        propertyTypeFilter.addEventListener('change', function() {
            // Update the location filter when property type changes
            updateLocationFilter(this.value);
            searchProperties(searchInput ? searchInput.value : '');
        });
    }

    if (locationFilter) {
        locationFilter.addEventListener('change', function() {
            searchProperties(searchInput ? searchInput.value : '');
        });
    }

    if (priceFilter) {
        priceFilter.addEventListener('change', function() {
            searchProperties(searchInput ? searchInput.value : '');
        });
    }

    if (areaFilter) {
        areaFilter.addEventListener('change', function() {
            searchProperties(searchInput ? searchInput.value : '');
        });
    }

    // Dashboard navigation - setup with enhanced functionality
    setupDashboardNavigation();
    
    // Property type change - show/hide house-specific fields
    const propertyType = document.getElementById('property-type');
    const houseFields = document.getElementById('house-fields');
    
    if (propertyType) {
        propertyType.addEventListener('change', function() {
            if (this.value === 'land') {
                houseFields.style.display = 'none';
            } else {
                houseFields.style.display = 'block';
            }
        });
    }
    
    // Edit property type change - show/hide house-specific fields
    const editPropertyType = document.getElementById('edit-property-type');
    const editHouseFields = document.getElementById('edit-house-fields');
    
    if (editPropertyType) {
        editPropertyType.addEventListener('change', function() {
            if (this.value === 'land') {
                editHouseFields.style.display = 'none';
            } else {
                editHouseFields.style.display = 'block';
            }
        });
    }
    
    // Add property form
    const addPropertyForm = document.getElementById('add-property-form');
    if (addPropertyForm) {
        addPropertyForm.addEventListener('submit', function(e) {
            e.preventDefault();
            addProperty();
        });
    }
    
    // Register form
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            registerAdmin();
        });
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            logout();
        });
    }
    
    // Add property button
    const addPropertyBtn = document.getElementById('add-property-btn');
    if (addPropertyBtn) {
        addPropertyBtn.addEventListener('click', function() {
            addPropertyModal.style.display = 'block';
        });
    }
    
    // Add transaction button
    const addTransactionBtn = document.getElementById('add-transaction-btn');
    if (addTransactionBtn) {
        addTransactionBtn.addEventListener('click', function() {
            addTransactionModal.style.display = 'block';
        });
    }
    
    // Add contact button
    const addContactBtn = document.getElementById('add-contact-btn');
    if (addContactBtn) {
        addContactBtn.addEventListener('click', function() {
            addContactModal.style.display = 'block';
        });
    }
    
    // Add finance button
    const addFinanceBtn = document.getElementById('add-finance-btn');
    if (addFinanceBtn) {
        addFinanceBtn.addEventListener('click', function() {
            addFinanceModal.style.display = 'block';
        });
    }
    
    // Add transaction form
    const addTransactionForm = document.getElementById('add-transaction-form');
    if (addTransactionForm) {
        addTransactionForm.addEventListener('submit', function(e) {
            e.preventDefault();
            addTransaction();
        });
    }
    
    // Add contact form
    const addContactForm = document.getElementById('add-contact-form');
    if (addContactForm) {
        addContactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            addContact();
        });
    }
    
    // Add finance form
    const addFinanceForm = document.getElementById('add-finance-form');
    if (addFinanceForm) {
        addFinanceForm.addEventListener('submit', function(e) {
            e.preventDefault();
            addFinance();
        });
    }

    // Edit property form
    const editPropertyForm = document.getElementById('edit-property-form');
    if (editPropertyForm) {
        editPropertyForm.addEventListener('submit', function(e) {
            e.preventDefault();
            updateProperty(e);
        });
    }

    // Edit transaction form
    const editTransactionForm = document.getElementById('edit-transaction-form');
    if (editTransactionForm) {
        editTransactionForm.addEventListener('submit', function(e) {
            e.preventDefault();
            updateTransaction(e);
        });
    }

    // Edit contact form
    const editContactForm = document.getElementById('edit-contact-form');
    if (editContactForm) {
        editContactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            updateContact(e);
        });
    }

    // Edit finance form
    const editFinanceForm = document.getElementById('edit-finance-form');
    if (editFinanceForm) {
        editFinanceForm.addEventListener('submit', function(e) {
            e.preventDefault();
            updateFinance(e);
        });
    }

    // Search functionality in dashboard
    setupDashboardSearch();
});

// Setup enhanced dashboard navigation functionality
function setupDashboardNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    
    // Add click event listeners to navigation buttons
    navButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            const tabName = this.getAttribute('data-tab');
            console.log('Dashboard tab clicked:', tabName);
            
            // Remove active class from all buttons
            navButtons.forEach(btn => btn.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Hide all tab contents
            document.querySelectorAll('.tab-content').forEach(content => {
                content.classList.remove('active');
                content.style.display = 'none';
            });
            
            // Show the selected tab content
            const targetTab = document.getElementById(tabName + '-tab');
            if (targetTab) {
                targetTab.classList.add('active');
                targetTab.style.display = 'block';
                console.log('Tab activated:', tabName + '-tab');
                
                // Load specific data for the selected tab
                loadTabData(tabName);
            } else {
                console.error('Tab not found:', tabName + '-tab');
            }
        });
    });
    
    console.log('Dashboard navigation setup completed');
}

// Function to load data for specific tabs
function loadTabData(tabName) {
    if (!currentUser) return;
    
    switch(tabName) {
        case 'properties':
            loadPropertiesTable();
            break;
        case 'transactions':
            if (currentUser.role === 'ceo' || currentUser.role === 'admin') {
                loadTransactionsTable();
            }
            break;
        case 'contacts':
            if (currentUser.role === 'ceo') {
                loadContactsTable();
            }
            break;
        case 'finances':
            if (currentUser.role === 'ceo') {
                loadFinancesTable();
            }
            break;
        case 'registrations':
            if (currentUser.role === 'ceo') {
                loadRegistrationRequestsTable();
            }
            break;
        default:
            console.log('Unknown tab:', tabName);
    }
}

// Setup search functionality for dashboard tables
function setupDashboardSearch() {
    // Property search
    const propertySearchBtn = document.getElementById('property-search-btn');
    const propertySearchInput = document.getElementById('property-search');
    
    if (propertySearchBtn && propertySearchInput) {
        propertySearchBtn.addEventListener('click', function() {
            searchPropertiesTable(propertySearchInput.value);
        });
        
        propertySearchInput.addEventListener('keyup', function(e) {
            if (e.key === 'Enter') {
                searchPropertiesTable(propertySearchInput.value);
            }
        });
    }
    
    // Transaction search
    const transactionSearchBtn = document.getElementById('transaction-search-btn');
    const transactionSearchInput = document.getElementById('transaction-search');
    
    if (transactionSearchBtn && transactionSearchInput) {
        transactionSearchBtn.addEventListener('click', function() {
            searchTransactionsTable(transactionSearchInput.value);
        });
        
        transactionSearchInput.addEventListener('keyup', function(e) {
            if (e.key === 'Enter') {
                searchTransactionsTable(transactionSearchInput.value);
            }
        });
    }
    
    // Contact search
    const contactSearchBtn = document.getElementById('contact-search-btn');
    const contactSearchInput = document.getElementById('contact-search');
    
    if (contactSearchBtn && contactSearchInput) {
        contactSearchBtn.addEventListener('click', function() {
            searchContactsTable(contactSearchInput.value);
        });
        
        contactSearchInput.addEventListener('keyup', function(e) {
            if (e.key === 'Enter') {
                searchContactsTable(contactSearchInput.value);
            }
        });
    }
    
    // Finance search
    const financeSearchBtn = document.getElementById('finance-search-btn');
    const financeSearchInput = document.getElementById('finance-search');
    
    if (financeSearchBtn && financeSearchInput) {
        financeSearchBtn.addEventListener('click', function() {
            searchFinancesTable(financeSearchInput.value);
        });
        
        financeSearchInput.addEventListener('keyup', function(e) {
            if (e.key === 'Enter') {
                searchFinancesTable(financeSearchInput.value);
            }
        });
    }
}

// Load properties into the grid (Featured Properties - accessible only to CEO and admin)
function loadProperties() {
    const container = document.getElementById('properties-container');
    if (!container) return;
    
    // Clear container
    container.innerHTML = '';
    
    // Check if there are properties
    if (properties.length === 0) {
        container.innerHTML = '<p class="no-properties">No properties available. Please add properties through the CEO dashboard.</p>';
        // Also update view section when no properties
        const viewContainer = document.getElementById('view-container');
        if (viewContainer) {
            viewContainer.innerHTML = '<p class="no-properties">No properties available. Please add properties through the CEO dashboard.</p>';
        }
        return;
    }
    
    properties.forEach(property => {
        const propertyCard = document.createElement('div');
        propertyCard.className = 'property-card';
        
        // Use default image if no photos provided
        const imageUrl = property.photos && property.photos.length > 0 ? 
            property.photos[0] : 
            'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80';
        
        propertyCard.innerHTML = `
            <div class="property-image" style="background-image: url('${imageUrl}')"></div>
            <div class="property-info">
                <h3>${getDisplayablePropertyName(property)}</h3>
                <p><i class="fas fa-map-marker-alt"></i> <strong>Location:</strong> ${property.place}</p>
                <p><i class="fas fa-phone"></i> <strong>Contact:</strong> <a href="tel:${property.phoneNumber || ''}" style="color: #333; text-decoration: none;">${getDisplayablePhoneNumber(property)}</a></p>
                <p><i class="fas fa-home"></i> <strong>Type:</strong> ${property.type.charAt(0).toUpperCase() + property.type.slice(1)}</p>
                ${property.type !== 'land' ? `<p><i class="fas fa-bed"></i> <strong>Details:</strong> ${property.bedrooms || 0} Bedrooms, <i class="fas fa-bath"></i> ${property.bathrooms || 0} Bathrooms</p>` : ''}
                ${property.landArea ? `<p><i class="fas fa-ruler-combined"></i> <strong>Area:</strong> ${property.landArea.toLocaleString()} m²</p>` : ''}
                <div class="property-price">$${property.price ? property.price.toLocaleString() : '0'}</div>
                <div class="property-description">${getDisplayableDescription(property)}</div>
                <a href="#" class="view-details" data-id="${property.id}">${translations[currentLang].view_details || 'View Details'}</a>
            </div>
        `;
        container.appendChild(propertyCard);
    });
    
    // Add event listeners to view details links
    document.querySelectorAll('#properties-container .view-details').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const id = parseInt(this.getAttribute('data-id'));
            showPropertyDetails(id);
        });
    });
    
    // Update location filter options
    updateLocationFilter();
    
    // Also load the view section to keep both sections in sync
    loadViewSection();
}

// Load View section with property cards (Public view - accessible to everyone)
// This function was moved to line 3349 to avoid duplication
// The updated version at line 3349 includes the hiding of Property Name, Contact Phone Number, and Description for public users

// Update location filter options based on available properties
function updateLocationFilter(selectedPropertyType = null) {
    const locationFilter = document.getElementById('location-filter');
    if (!locationFilter) return;
    
    // Get unique locations from properties, filtered by property type if specified
    let locations = [];
    if (selectedPropertyType) {
        // Filter locations based on selected property type
        locations = [...new Set(properties
            .filter(property => property.type === selectedPropertyType)
            .map(property => property.place)
            .filter(place => place))];
    } else {
        // Get all unique locations
        locations = [...new Set(properties.map(property => property.place).filter(place => place))];
    }
    
    // Clear existing options except the first one
    locationFilter.innerHTML = '<option value="">All Locations</option>';
    
    // Add locations to the filter
    locations.forEach(location => {
        const option = document.createElement('option');
        option.value = location;
        option.textContent = location;
        locationFilter.appendChild(option);
    });
}

// Show property details in modal
function showPropertyDetails(id) {
    const property = properties.find(p => p.id === id);
    if (!property) {
        alert('Property not found');
        return;
    }
    
    const detailContent = document.getElementById('property-detail-content');
    if (!detailContent) return;
    
    // Create media items array for carousel
    let mediaItems = [];
    
    // Add photos to media items
    if (property.photos && property.photos.length > 0) {
        property.photos.forEach((photo, index) => {
            mediaItems.push({
                type: 'photo',
                src: photo,
                title: `Photo ${index + 1}`
            });
        });
    }
    
    // Add videos to media items
    if (property.videos && property.videos.length > 0) {
        property.videos.forEach((video, index) => {
            mediaItems.push({
                type: 'video',
                src: video,
                title: `Video ${index + 1}`
            });
        });
    }
    
    // Generate carousel HTML
    let carouselHtml = '';
    if (mediaItems.length > 0) {
        carouselHtml = `
            <div class="media-carousel">
                <div class="carousel-container">
                    <div class="carousel-wrapper" id="carousel-wrapper">
                        ${mediaItems.map((item, index) => `
                            <div class="carousel-slide ${index === 0 ? 'active' : ''}" data-index="${index}">
                                ${item.type === 'photo' ? 
                                    `<img src="${item.src}" alt="${item.title}" class="carousel-media" />` :
                                    `<video controls class="carousel-media">
                                        <source src="${item.src}" type="video/mp4">
                                        Your browser does not support the video tag.
                                    </video>`}
                                <div class="media-info-overlay">
                                    <span class="media-counter">${index + 1} / ${mediaItems.length}</span>
                                    <h3 class="media-title">${item.title}</h3>
                                    <span class="media-type">${item.type === 'photo' ? 'Photo' : 'Video'}</span>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    
                    <!-- Navigation arrows -->
                    <button class="carousel-nav prev" id="carousel-prev">
                        <i class="fas fa-chevron-left"></i>
                    </button>
                    <button class="carousel-nav next" id="carousel-next">
                        <i class="fas fa-chevron-right"></i>
                    </button>
                    
                    <!-- Close button -->
                    <button class="carousel-close" id="carousel-close">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <!-- Thumbnails -->
                <div class="carousel-thumbnails" id="carousel-thumbnails">
                    ${mediaItems.map((item, index) => `
                        <div class="thumbnail ${index === 0 ? 'active' : ''}" data-index="${index}">
                            ${item.type === 'photo' ? 
                                `<img src="${item.src}" alt="${item.title}" />` :
                                `<div class="video-thumbnail">
                                    <i class="fas fa-play"></i>
                                </div>`}
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    } else {
        carouselHtml = `
            <div class="no-media-top">
                <i class="fas fa-images"></i>
                <p>${translations[currentLang].no_photos_videos || 'No photos or videos available for this property.'}</p>
            </div>
        `;
    }
    
    detailContent.innerHTML = `
        ${carouselHtml}
        <div class="property-detail-info">
            <div class="property-header">
                <h2>${getDisplayablePropertyName(property)}</h2>
                <div class="property-detail-price">$${property.price ? property.price.toLocaleString() : '0'}</div>
            </div>
            
            <div class="property-main-details">
                <div class="property-basic-info">
                    <p><i class="fas fa-map-marker-alt"></i> <strong>${translations[currentLang].location || 'Location'}:</strong> ${property.place}</p>
                    <p><i class="fas fa-phone"></i> <strong>${translations[currentLang].contact_info || 'Contact'}:</strong> <a href="tel:${property.phoneNumber}" style="color: #333; text-decoration: none;">${getDisplayablePhoneNumber(property)}</a></p>
                    <p><i class="fas fa-home"></i> <strong>${translations[currentLang].property_type || 'Property Type'}:</strong> ${property.type.charAt(0).toUpperCase() + property.type.slice(1)}</p>
                </div>
                
                ${property.type !== 'land' ? `
                    <div class="property-detail-specs">
                        <p><i class="fas fa-bed"></i> <strong>${translations[currentLang].bedrooms || 'Bedrooms'}:</strong> ${property.bedrooms || 'N/A'}</p>
                        <p><i class="fas fa-bath"></i> <strong>${translations[currentLang].bathrooms || 'Bathrooms'}:</strong> ${property.bathrooms || 'N/A'}</p>
                        <p><i class="fas fa-layer-group"></i> <strong>${translations[currentLang].floor || 'Floor'}:</strong> ${property.floor || 'N/A'}</p>
                    </div>
                ` : ''}
                
                ${property.landArea ? `
                    <div class="property-area-info">
                        <p><i class="fas fa-ruler-combined"></i> <strong>${translations[currentLang].area || 'Area'}:</strong> ${property.landArea.toLocaleString()} m²</p>
                    </div>
                ` : ''}
            </div>
            
            <div class="property-detail-description">
                <h3><i class="fas fa-align-left"></i> ${translations[currentLang].description || 'Description'}</h3>
                <p>${getDisplayableDescription(property)}</p>
            </div>
        </div>
    `;
    
    // Get the property modal element
    const modalElement = document.getElementById('property-modal');
    if (modalElement) {
        // Display the modal
        modalElement.style.display = 'block';
        
        // Add event listeners for carousel navigation after a short delay to ensure DOM is ready
        if (mediaItems.length > 0) {
            setTimeout(() => {
                setupCarouselNavigation(mediaItems);
            }, 100);
        }
    }
}

// Show property details in modal for public users
function showPropertyDetailsPublic(id) {
    const property = properties.find(p => p.id === id);
    if (!property) {
        alert('Property not found');
        return;
    }
    
    const detailContent = document.getElementById('property-detail-content');
    if (!detailContent) return;
    
    // Create media items array for carousel
    let mediaItems = [];
    
    // Add photos to media items
    if (property.photos && property.photos.length > 0) {
        property.photos.forEach((photo, index) => {
            mediaItems.push({
                type: 'photo',
                src: photo,
                title: `Photo ${index + 1}`
            });
        });
    }
    
    // Add videos to media items
    if (property.videos && property.videos.length > 0) {
        property.videos.forEach((video, index) => {
            mediaItems.push({
                type: 'video',
                src: video,
                title: `Video ${index + 1}`
            });
        });
    }
    
    // Generate carousel HTML
    let carouselHtml = '';
    if (mediaItems.length > 0) {
        carouselHtml = `
            <div class="media-carousel">
                <div class="carousel-container">
                    <div class="carousel-wrapper" id="carousel-wrapper">
                        ${mediaItems.map((item, index) => `
                            <div class="carousel-slide ${index === 0 ? 'active' : ''}" data-index="${index}">
                                ${item.type === 'photo' ? 
                                    `<img src="${item.src}" alt="${item.title}" class="carousel-media" />` :
                                    `<video controls class="carousel-media">
                                        <source src="${item.src}" type="video/mp4">
                                        Your browser does not support the video tag.
                                    </video>`}
                                <div class="media-info-overlay">
                                    <span class="media-counter">${index + 1} / ${mediaItems.length}</span>
                                    <h3 class="media-title">${item.title}</h3>
                                    <span class="media-type">${item.type === 'photo' ? 'Photo' : 'Video'}</span>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    
                    <!-- Navigation arrows -->
                    <button class="carousel-nav prev" id="carousel-prev">
                        <i class="fas fa-chevron-left"></i>
                    </button>
                    <button class="carousel-nav next" id="carousel-next">
                        <i class="fas fa-chevron-right"></i>
                    </button>
                    
                    <!-- Close button -->
                    <button class="carousel-close" id="carousel-close">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <!-- Thumbnails -->
                <div class="carousel-thumbnails" id="carousel-thumbnails">
                    ${mediaItems.map((item, index) => `
                        <div class="thumbnail ${index === 0 ? 'active' : ''}" data-index="${index}">
                            ${item.type === 'photo' ? 
                                `<img src="${item.src}" alt="${item.title}" />` :
                                `<div class="video-thumbnail">
                                    <i class="fas fa-play"></i>
                                </div>`}
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    } else {
        carouselHtml = `
            <div class="no-media-top">
                <i class="fas fa-images"></i>
                <p>${translations[currentLang].no_photos_videos || 'No photos or videos available for this property.'}</p>
            </div>
        `;
    }
    
    // For public users, hide Property Name, Contact Phone Number, and Description
    const propertyName = currentUser ? getDisplayablePropertyNamePublic(property) : '';
    const propertyHeader = propertyName ? `<h2>${propertyName}</h2>` : '';
    const phoneContact = currentUser ? 
        `<p><i class="fas fa-phone"></i> <strong>${translations[currentLang].contact_info || 'Contact'}:</strong> <a href="tel:${property.phoneNumber}" style="color: #333; text-decoration: none;">${getDisplayablePhoneNumberPublic(property)}</a></p>` : 
        `<p><i class="fas fa-phone"></i> <strong>${translations[currentLang].contact_info || 'Contact'}:</strong> <a href="tel:+9647501466346" style="color: #333; text-decoration: none;">+9647501466346</a></p>`;
    const descriptionContent = currentUser ? 
        `<div class="property-detail-description">
            <h3><i class="fas fa-align-left"></i> ${translations[currentLang].description || 'Description'}</h3>
            <p>${getDisplayableDescriptionPublic(property)}</p>
        </div>` : 
        '';
    
    detailContent.innerHTML = `
        ${carouselHtml}
        <div class="property-detail-info">
            <div class="property-header">
                ${propertyHeader}
                <div class="property-detail-price">$${property.price ? property.price.toLocaleString() : '0'}</div>
            </div>
            
            <div class="property-main-details">
                <div class="property-basic-info">
                    <p><i class="fas fa-map-marker-alt"></i> <strong>${translations[currentLang].location || 'Location'}:</strong> ${property.place}</p>
                    ${phoneContact}
                    <p><i class="fas fa-home"></i> <strong>${translations[currentLang].property_type || 'Property Type'}:</strong> ${property.type.charAt(0).toUpperCase() + property.type.slice(1)}</p>
                </div>
                
                ${property.type !== 'land' ? `
                    <div class="property-detail-specs">
                        <p><i class="fas fa-bed"></i> <strong>${translations[currentLang].bedrooms || 'Bedrooms'}:</strong> ${property.bedrooms || 'N/A'}</p>
                        <p><i class="fas fa-bath"></i> <strong>${translations[currentLang].bathrooms || 'Bathrooms'}:</strong> ${property.bathrooms || 'N/A'}</p>
                        <p><i class="fas fa-layer-group"></i> <strong>${translations[currentLang].floor || 'Floor'}:</strong> ${property.floor || 'N/A'}</p>
                    </div>
                ` : ''}
                
                ${property.landArea ? `
                    <div class="property-area-info">
                        <p><i class="fas fa-ruler-combined"></i> <strong>${translations[currentLang].area || 'Area'}:</strong> ${property.landArea.toLocaleString()} m²</p>
                    </div>
                ` : ''}
            </div>
            
            ${descriptionContent}
        </div>
    `;
    
    // Get the property modal element
    const modalElement = document.getElementById('property-modal');
    if (modalElement) {
        // Display the modal
        modalElement.style.display = 'block';
        
        // Add event listeners for carousel navigation after a short delay to ensure DOM is ready
        if (mediaItems.length > 0) {
            setTimeout(() => {
                setupCarouselNavigation(mediaItems);
            }, 100);
        }
    }
}

// Separate function for carousel navigation to avoid scope issues
function setupCarouselNavigation(mediaItems) {
    // Remove any existing event listeners to prevent duplicates
    const prevBtn = document.getElementById('carousel-prev');
    const nextBtn = document.getElementById('carousel-next');
    const closeBtn = document.getElementById('carousel-close');
    const thumbnails = document.querySelectorAll('.thumbnail');
    
    // Remove existing event listeners by cloning and replacing elements
    if (prevBtn) {
        const newPrevBtn = prevBtn.cloneNode(true);
        prevBtn.parentNode.replaceChild(newPrevBtn, prevBtn);
        newPrevBtn.addEventListener('click', () => {
            navigateCarousel(-1, mediaItems);
        });
    }
    
    if (nextBtn) {
        const newNextBtn = nextBtn.cloneNode(true);
        nextBtn.parentNode.replaceChild(newNextBtn, nextBtn);
        newNextBtn.addEventListener('click', () => {
            navigateCarousel(1, mediaItems);
        });
    }
    
    if (closeBtn) {
        const newCloseBtn = closeBtn.cloneNode(true);
        closeBtn.parentNode.replaceChild(newCloseBtn, closeBtn);
        newCloseBtn.addEventListener('click', () => {
            const modal = document.getElementById('property-modal');
            if (modal) modal.style.display = 'none';
        });
    }
    
    // Update thumbnail event listeners
    if (thumbnails) {
        thumbnails.forEach((thumb, index) => {
            const newThumb = thumb.cloneNode(true);
            thumb.parentNode.replaceChild(newThumb, thumb);
            newThumb.addEventListener('click', () => {
                updateCarousel(index, mediaItems);
            });
        });
    }
}

    
    // Set up keyboard navigation
    setupKeyboardNavigation(mediaItems);

// Function to navigate carousel (direction: -1 for previous, 1 for next)

// Function to navigate carousel (direction: -1 for previous, 1 for next)
function navigateCarousel(direction, mediaItems) {
    const slides = document.querySelectorAll('.carousel-slide');
    const thumbnails = document.querySelectorAll('.thumbnail');
    const counterElement = document.querySelector('.media-counter');
    
    if (slides.length === 0) return;
    
    // Find current active slide
    let currentIndex = 0;
    slides.forEach((slide, index) => {
        if (slide.classList.contains('active')) {
            currentIndex = index;
        }
    });
    
    // Calculate new index
    let newIndex = currentIndex + direction;
    if (newIndex < 0) newIndex = slides.length - 1;
    if (newIndex >= slides.length) newIndex = 0;
    
    // Update carousel
    updateCarousel(newIndex, mediaItems);
}

// Function to update carousel display
function updateCarousel(index, mediaItems) {
    const slides = document.querySelectorAll('.carousel-slide');
    const thumbnails = document.querySelectorAll('.thumbnail');
    const counterElement = document.querySelector('.media-counter');
    
    if (slides.length === 0 || index >= slides.length) return;
    
    // Update slides
    slides.forEach((slide, i) => {
        if (i === index) {
            slide.classList.add('active');
            // If it's a video, pause all others and play this one
            if (mediaItems && mediaItems[i] && mediaItems[i].type === 'video') {
                const videos = document.querySelectorAll('.carousel-media');
                videos.forEach(video => {
                    if (video.closest('.carousel-slide') === slide) {
                        video.play().catch(e => console.log('Autoplay prevented'));
                    } else {
                        video.pause();
                        video.currentTime = 0;
                    }
                });
            }
        } else {
            slide.classList.remove('active');
            // Pause videos when not active
            if (mediaItems && mediaItems[i] && mediaItems[i].type === 'video') {
                const video = slide.querySelector('.carousel-media');
                if (video) {
                    video.pause();
                    video.currentTime = 0;
                }
            }
        }
    });
    
    // Update thumbnails
    if (thumbnails) {
        thumbnails.forEach((thumb, i) => {
            if (i === index) {
                thumb.classList.add('active');
            } else {
                thumb.classList.remove('active');
            }
        });
    }
    
    // Update counter in overlay
    if (counterElement && mediaItems) {
        counterElement.textContent = `${index + 1} / ${mediaItems.length}`;
    }
}

// Function to set up keyboard navigation
function setupKeyboardNavigation(mediaItems) {
    // Remove any existing keyboard event listeners
    document.removeEventListener('keydown', window.carouselKeyboardHandler);
    
    // Create new keyboard handler
    window.carouselKeyboardHandler = function(e) {
        const modal = document.getElementById('property-modal');
        if (modal && modal.style.display === 'block') {
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                navigateCarousel(-1, mediaItems);
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                navigateCarousel(1, mediaItems);
            } else if (e.key === 'Escape') {
                modal.style.display = 'none';
            }
        }
    };
    
    // Add keyboard navigation listener
    document.addEventListener('keydown', window.carouselKeyboardHandler);
}

function loadPropertyListings() {
    let xhr = new XMLHttpRequest();
    xhr.open("GET", "/listings");
    xhr.onreadystatechange = function () {
        if (this.readyState == XMLHttpRequest.DONE && this.status == 200) {
            displayProperties(JSON.parse(this.responseText));
        }
    }
    xhr.send();
}

function displayProperties(properties) {
    let propertyContainer = document.getElementById('property-container');
    propertyContainer.innerHTML = "";

    properties.forEach((property, index) => {
        let propertyElement = document.createElement('div');
        propertyElement.className = 'property-item';

        propertyElement.innerHTML = `
            <div class="property-photo"><img src="${property.image_url}" alt="Property Image"></div>
            <div class="property-info">
                <div class="property-title">${property.title}</div>
                <div class="property-price">$${property.price.toLocaleString()}</div>
                <div class="property-address">${property.address}</div>
                <button id="details-btn-${property.id}" data-id="${property.id}">Details</button>
            </div>
            <div class="property-description" id="description-${property.id}" style="display: none;">
                ${property.description}
            </div>
        `;

        let detailsBtn = propertyElement.querySelector('button');
        detailsBtn.addEventListener('click', (e) => {
            e.stopPropagation();

            const descriptionId = detailsBtn.getAttribute('data-id');
            let descriptionDiv = document.getElementById(`description-${descriptionId}`);
            let detailsButtons = document.querySelectorAll('[data-id]');

            // Close other details and only show this property
            detailsButtons.forEach(btn => {
                const description = document.getElementById(`description-${btn.getAttribute('data-id')}`);
                if (description && description != descriptionDiv) {
                    description.style.display = 'none';
                }
            });
            descriptionDiv.style.display = 'block';
        });

        propertyContainer.appendChild(propertyElement);

        let descriptionDiv = propertyElement.querySelector('.property-description');
        descriptionDiv.addEventListener('click', (e) => {
            e.stopPropagation();
        });

        propertyElement.addEventListener('click', (e) => {
            const propertyModal = document.getElementById('property-modal');
            propertyModal.style.display = 'block';
            const modalImage = document.getElementById('modal-image');
            modalImage.src = property.image_url;

            const modalTitle = document.getElementById('modal-title');
            modalTitle.textContent = property.title;

            const modalPrice = document.getElementById('modal-price');
            modalPrice.textContent = `$${property.price.toLocaleString()}`;

            const modalAddress = document.getElementById('modal-address');
            modalAddress.textContent = property.address;

            const modalDescription = document.getElementById('modal-description');
            modalDescription.textContent = property.description;
        });

        document.querySelector('body').addEventListener('click', (e) => {
            if (!e.target.matches('[data-id]')) {
                const descriptionDiv = propertyElement.querySelector('.property-description');
                if (descriptionDiv && descriptionDiv.style.display === 'block') {
                    descriptionDiv.style.display = 'none';
                }
                propertyModal.style.display = 'none';
            }
        });

        document.querySelector('body').addEventListener('keydown', (e) => {
            if (e.key === 'Escape' || e.key === 'Esc' || e.keyCode === 27) {
                document.removeEventListener('keydown', handleKeyboardNavigation);
                document.addEventListener('keydown', handleKeyboardNavigation);
                propertyModal.style.display = 'none';
            }
        });
    });
    
    // Remove any existing listeners to prevent duplicates
    document.removeEventListener('keydown', handleKeyboardNavigation);
    // Add keyboard navigation listener
    document.addEventListener('keydown', handleKeyboardNavigation);
}

function handleKeyboardNavigation(e) {
    if (e.key === 'Escape' || e.key === 'Esc' || e.keyCode === 27) {
        propertyModal.style.display = 'none';
    }
}

// Global variable to track current slide
let currentSlideIndex = 0;
let totalSlides = 0;

// Initialize slide gallery

// Navigate slides with smooth animation

// Go to specific slide

// Update slide display and animations

// Auto-advance slides (optional)

// Keyboard navigation for slides

// Toggle fullscreen mode for slide gallery

// Listen for fullscreen change events

// Add keyboard event listener when modal opens

// Modern header scroll effect

// Initialize modern header and existing functionality
// Removed duplicate DOMContentLoaded event handler to avoid conflicts

// Function to switch main media in the gallery with enhanced animations
function switchMainMedia(index, type, src, title) {
    const mainContainer = document.getElementById('main-media-container');
    const mediaCounter = document.getElementById('media-counter');
    const mediaTitle = document.getElementById('media-title');
    const thumbnails = document.querySelectorAll('.media-thumbnail');
    
    if (!mainContainer) return;
    
    // Add fade out effect
    const currentMedia = mainContainer.querySelector('.main-media-item');
    if (currentMedia) {
        currentMedia.style.opacity = '0';
        currentMedia.style.transform = 'scale(0.95)';
        
        setTimeout(() => {
            // Update main media content with enhanced styling
            if (type === 'photo') {
                mainContainer.innerHTML = `
                    <img src="${src}" 
                         alt="${title}" 
                         class="main-media-item" 
                         onclick="openLightbox('${src}', '${title}', 'photo')"
                         style="opacity: 0; transform: scale(1.05); transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);">
                `;
            } else {
                mainContainer.innerHTML = `
                    <video controls 
                           class="main-media-item" 
                           autoplay 
                           style="opacity: 0; transform: scale(1.05); transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);">
                        <source src="${src}" type="video/mp4">
                        Your browser does not support the video tag.
                    </video>
                `;
            }
            
            // Trigger fade in animation
            setTimeout(() => {
                const newMedia = mainContainer.querySelector('.main-media-item');
                if (newMedia) {
                    newMedia.style.opacity = '1';
                    newMedia.style.transform = 'scale(1)';
                }
            }, 50);
            
        }, 250);
    } else {
        // Initial load
        if (type === 'photo') {
            mainContainer.innerHTML = `<img src="${src}" alt="${title}" class="main-media-item" onclick="openLightbox('${src}', '${title}', 'photo')">`;            } else {
            mainContainer.innerHTML = `
                <video controls class="main-media-item" autoplay>
                    <source src="${src}" type="video/mp4">
                    Your browser does not support the video tag.
                </video>
            `;
        }
    }
    
    // Update media info with animation
    const totalItems = thumbnails.length;
    if (mediaCounter) {
        mediaCounter.style.transform = 'scale(0.8)';
        setTimeout(() => {
            mediaCounter.textContent = `${index + 1} / ${totalItems}`;
            mediaCounter.style.transform = 'scale(1)';
        }, 200);
    }
    
    if (mediaTitle) {
        mediaTitle.style.opacity = '0';
        setTimeout(() => {
            mediaTitle.textContent = title;
            mediaTitle.style.opacity = '1';
        }, 200);
    }
    
    // Update active thumbnail with enhanced effects
    thumbnails.forEach((thumb, i) => {
        if (i === index) {
            thumb.classList.add('active');
            thumb.style.transform = 'translateY(-8px) scale(1.05)';
        } else {
            thumb.classList.remove('active');
            thumb.style.transform = '';
        }
    });
}

// Enhanced lightbox function for full-screen viewing
function openLightbox(src, title, type) {
    // Create lightbox modal
    const lightbox = document.createElement('div');
    lightbox.className = 'lightbox-modal';
    lightbox.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.95);
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        backdrop-filter: blur(20px);
    `;
    
    const lightboxContent = document.createElement('div');
    lightboxContent.style.cssText = `
        max-width: 95%;
        max-height: 95%;
        position: relative;
        transform: scale(0.8);
        transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        border-radius: 15px;
        overflow: hidden;
        box-shadow: 0 25px 80px rgba(0, 0, 0, 0.5);
    `;
    
    if (type === 'photo') {
        const img = document.createElement('img');
        img.src = src;
        img.alt = title;
        img.style.cssText = `
            width: 100%;
            height: 100%;
            object-fit: contain;
            border-radius: 15px;
        `;
        lightboxContent.appendChild(img);
    } else {
        const video = document.createElement('video');
        video.controls = true;
        video.autoplay = true;
        video.style.cssText = `
            width: 100%;
            height: 100%;
            object-fit: contain;
            border-radius: 15px;
        `;
        const source = document.createElement('source');
        source.src = src;
        source.type = 'video/mp4';
        video.appendChild(source);
        lightboxContent.appendChild(video);
    }
    
    // Close button
    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = '<i class="fas fa-times"></i>';
    closeBtn.style.cssText = `
        position: absolute;
        top: -50px;
        right: -50px;
        background: linear-gradient(135deg, #ff6b6b, #ee5a24);
        color: white;
        border: none;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        font-size: 18px;
        cursor: pointer;
        transition: all 0.3s ease;
        box-shadow: 0 8px 20px rgba(255, 107, 107, 0.4);
        z-index: 10001;
    `;
    
    closeBtn.onmouseover = () => {
        closeBtn.style.transform = 'scale(1.1) rotate(90deg)';
        closeBtn.style.boxShadow = '0 12px 30px rgba(255, 107, 107, 0.6)';
    };
    
    closeBtn.onmouseout = () => {
        closeBtn.style.transform = 'scale(1) rotate(0deg)';
        closeBtn.style.boxShadow = '0 8px 20px rgba(255, 107, 107, 0.4)';
    };
    
    // Title overlay
    const titleOverlay = document.createElement('div');
    titleOverlay.textContent = title;
    titleOverlay.style.cssText = `
        position: absolute;
        bottom: -60px;
        left: 50%;
        transform: translateX(-50%);
        background: linear-gradient(135deg, rgba(102, 126, 234, 0.9), rgba(118, 75, 162, 0.9));
        color: white;
        padding: 15px 30px;
        border-radius: 30px;
        font-weight: 600;
        font-size: 1.1rem;
        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
        backdrop-filter: blur(10px);
        box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
    `;
    
    // Close functions
    const closeLightbox = () => {
        lightbox.style.opacity = '0';
        lightboxContent.style.transform = 'scale(0.8)';
        setTimeout(() => {
            if (lightbox.parentNode) {
                document.body.removeChild(lightbox);
            }
        }, 400);
    };
    
    closeBtn.onclick = closeLightbox;
    lightbox.onclick = (e) => {
        if (e.target === lightbox) closeLightbox();
    };
    
    // Keyboard support
    const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
            closeLightbox();
            document.removeEventListener('keydown', handleKeyDown);
        }
    };
    document.addEventListener('keydown', handleKeyDown);
    
    // Append elements
    lightboxContent.appendChild(closeBtn);
    lightboxContent.appendChild(titleOverlay);
    lightbox.appendChild(lightboxContent);
    document.body.appendChild(lightbox);
    
    // Trigger animations
    setTimeout(() => {
        lightbox.style.opacity = '1';
        lightboxContent.style.transform = 'scale(1)';
    }, 50);
}

// Function to enlarge image when clicked (keeping for compatibility)
function enlargeImage(src) {
    // Create a modal for the enlarged image
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        z-index: 3000;
        left: 0;
        top: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.9);
        display: flex;
        align-items: center;
        justify-content: center;
    `;
    
    const img = document.createElement('img');
    img.src = src;
    img.style.cssText = `
        max-width: 90%;
        max-height: 90%;
        object-fit: contain;
    `;
    
    const closeBtn = document.createElement('span');
    closeBtn.innerHTML = '&times;';
    closeBtn.style.cssText = `
        position: absolute;
        top: 20px;
        right: 30px;
        color: white;
        font-size: 40px;
        font-weight: bold;
        cursor: pointer;
    `;
    
    closeBtn.onclick = function() {
        document.body.removeChild(modal);
    };
    
    modal.onclick = function(event) {
        if (event.target === modal) {
            document.body.removeChild(modal);
        }
    };
    
    modal.appendChild(closeBtn);
    modal.appendChild(img);
    document.body.appendChild(modal);
}

// Search properties on public page
function searchProperties(query) {
    const propertyTypeFilter = document.getElementById('property-type-filter').value;
    const locationFilter = document.getElementById('location-filter').value;
    const priceFilter = document.getElementById('price-filter').value;
    const areaFilter = document.getElementById('area-filter').value;
    
    // Show/hide location filter based on property type selection
    const locationFilterElement = document.getElementById('location-filter');
    if (propertyTypeFilter) {
        locationFilterElement.style.display = 'inline-block';
        // Update location options based on selected property type
        updateLocationFilter(propertyTypeFilter);
    } else {
        locationFilterElement.style.display = 'none';
        // Show all locations when no property type is selected
        updateLocationFilter();
    }
    
    if (!query && !propertyTypeFilter && !locationFilter && !priceFilter && !areaFilter) {
        loadProperties();
        loadViewSection(); // Also update the view section
        return;
    }
    
    const filteredProperties = properties.filter(property => {
        const matchesSearch = !query || 
            (property.name && property.name.toLowerCase().includes(query.toLowerCase())) ||
            (property.place && property.place.toLowerCase().includes(query.toLowerCase()));
            
        const matchesType = !propertyTypeFilter || property.type === propertyTypeFilter;
        const matchesLocation = !locationFilter || property.place === locationFilter;
        
        // Price filter
        let matchesPrice = true;
        if (priceFilter) {
            const price = property.price || 0;
            if (priceFilter === '0-50000') {
                matchesPrice = price <= 50000;
            } else if (priceFilter === '50000-100000') {
                matchesPrice = price > 50000 && price <= 100000;
            } else if (priceFilter === '100000-150000') {
                matchesPrice = price > 100000 && price <= 150000;
            } else if (priceFilter === '150000-200000') {
                matchesPrice = price > 150000 && price <= 200000;
            } else if (priceFilter === '200000-500000') {
                matchesPrice = price > 200000 && price <= 500000;
            } else if (priceFilter === '500000+') {
                matchesPrice = price > 500000;
            }
        }
        
        // Area filter
        let matchesArea = true;
        if (areaFilter && property.landArea) {
            const area = property.landArea;
            if (areaFilter === '100') {
                matchesArea = area <= 100;
            } else if (areaFilter === '100-150') {
                matchesArea = area > 100 && area <= 150;
            } else if (areaFilter === '200-300') {
                matchesArea = area > 200 && area <= 300;
            } else if (areaFilter === '300-400') {
                matchesArea = area > 300 && area <= 400;
            } else if (areaFilter === '400-2000') {
                matchesArea = area > 400 && area <= 2000;
            } else if (areaFilter === '2000+') {
                matchesArea = area > 2000;
            }
        } else if (areaFilter && !property.landArea) {
            // If area filter is selected but property has no area data, exclude it
            matchesArea = false;
        }
        
        return matchesSearch && matchesType && matchesLocation && matchesPrice && matchesArea;
    });
    
    // Update Properties section
    updatePropertiesContainer(filteredProperties);
    
    // Update Property Gallery & Details section
    updateViewContainer(filteredProperties);
}

// Helper function to update properties container with filtered results
function updatePropertiesContainer(filteredProperties) {
    const container = document.getElementById('properties-container');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (filteredProperties.length === 0) {
        container.innerHTML = '<p class="no-properties">No properties found matching your search.</p>';
        return;
    }
    
    filteredProperties.forEach(property => {
        const propertyCard = document.createElement('div');
        propertyCard.className = 'property-card';
        
        // Use default image if no photos provided
        const imageUrl = property.photos && property.photos.length > 0 ? 
            property.photos[0] : 
            'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80';
        
        propertyCard.innerHTML = `
            <div class="property-image" style="background-image: url('${imageUrl}')"></div>
            <div class="property-info">
                <h3>${getDisplayablePropertyName(property)}</h3>
                <p><strong>Location:</strong> ${property.place || 'N/A'}</p>
                <p><strong>Type:</strong> ${property.type ? property.type.charAt(0).toUpperCase() + property.type.slice(1) : 'N/A'}</p>
                ${property.type !== 'land' ? `<p><strong>Details:</strong> ${property.bedrooms || 0} Bedrooms, ${property.bathrooms || 0} Bathrooms</p>` : ''}
                <div class="property-price">$${property.price ? property.price.toLocaleString() : '0'}</div>
                <a href="#" class="view-details" data-id="${property.id}">${translations[currentLang].view_details || 'View Details'}</a>
            </div>
        `;
        container.appendChild(propertyCard);
    });
    
    // Add event listeners to view details links
    document.querySelectorAll('#properties-container .view-details').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const id = parseInt(this.getAttribute('data-id'));
            showPropertyDetailsPublic(id);
        });
    });
}

// Helper function to update view container with filtered results
function updateViewContainer(filteredProperties) {
    const container = document.getElementById('view-container');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (filteredProperties.length === 0) {
        container.innerHTML = '<p class="no-properties">No properties found matching your search.</p>';
        return;
    }
    
    filteredProperties.forEach(property => {
        const propertyCard = document.createElement('div');
        propertyCard.className = 'property-card';
        
        // Use default image if no photos provided
        const imageUrl = property.photos && property.photos.length > 0 ? 
            property.photos[0] : 
            'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80';
        
        // Create the property card with gallery-style layout, hiding Property Name, Contact Phone Number, and Description for public users
        const propertyName = currentUser ? getDisplayablePropertyName(property) : '';
        const propertyHeader = propertyName ? `<h3>${propertyName}</h3>` : '';
        
        propertyCard.innerHTML = `
            <div class="property-image" style="background-image: url('${imageUrl}')">
                <div class="property-price-overlay">$${property.price ? property.price.toLocaleString() : '0'}</div>
            </div>
            <div class="property-info">
                ${propertyHeader}
                <p><i class="fas fa-map-marker-alt"></i> <strong>Location:</strong> ${property.place}</p>
                ${property.type !== 'land' ? `
                    <div class="property-details">
                        <p><i class="fas fa-bed"></i> <strong>Bedrooms:</strong> ${property.bedrooms || 'N/A'}</p>
                        <p><i class="fas fa-bath"></i> <strong>Bathrooms:</strong> ${property.bathrooms || 'N/A'}</p>
                        <p><i class="fas fa-layer-group"></i> <strong>Floor:</strong> ${property.floor || 'N/A'}</p>
                    </div>
                ` : '<p><i class="fas fa-seedling"></i> <strong>Type:</strong> Land</p>'}
                ${property.photos && property.photos.length > 0 ? `<p><i class="fas fa-images"></i> <strong>Photos:</strong> ${property.photos.length} available</p>` : ''}
                ${property.videos && property.videos.length > 0 ? `<p><i class="fas fa-video"></i> <strong>Videos:</strong> ${property.videos.length} available</p>` : ''}
                <div class="property-price">$${property.price ? property.price.toLocaleString() : '0'}</div>
                <a href="#" class="view-details" data-id="${property.id}">${translations[currentLang].view_details || 'View Details'}</a>
            </div>
        `;
        container.appendChild(propertyCard);
    });
    
    // Add event listeners to view details links
    document.querySelectorAll('#view-container .view-details').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const id = parseInt(this.getAttribute('data-id'));
            showPropertyDetailsPublic(id);
        });
    });
}

// Load View section with property cards (Public view - accessible to everyone)
function loadViewSection() {
    const container = document.getElementById('view-container');
    if (!container) return;
    
    // Clear container
    container.innerHTML = '';
    
    // Check if there are properties
    if (properties.length === 0) {
        container.innerHTML = '<p class="no-properties">No properties available. Please add properties through the CEO dashboard.</p>';
        return;
    }
    
    properties.forEach(property => {
        const propertyCard = document.createElement('div');
        propertyCard.className = 'property-card';
        
        // Use default image if no photos provided
        const imageUrl = property.photos && property.photos.length > 0 ? 
            property.photos[0] : 
            'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80';
        
        // Create the property card with only requested info, hiding Property Name, Contact Phone Number, and Description for public users
        const propertyName = currentUser ? getDisplayablePropertyNamePublic(property) : '';
        const propertyHeader = propertyName ? `<h3>${propertyName}</h3>` : '';
        
        propertyCard.innerHTML = `
            <div class="property-image" style="background-image: url('${imageUrl}')">
                <div class="property-price-overlay">$${property.price ? property.price.toLocaleString() : '0'}</div>
            </div>
            <div class="property-info">
                ${propertyHeader}
                <p><i class="fas fa-map-marker-alt"></i> <strong>Location:</strong> ${property.place}</p>
                <p><i class="fas fa-phone"></i> <strong>Contact:</strong> <a href="tel:+9647501466346" style="color: #333; text-decoration: none;">+9647501466346</a></p>
                ${property.type !== 'land' ? `
                    <div class="property-details">
                        <p><i class="fas fa-bed"></i> <strong>Bedrooms:</strong> ${property.bedrooms || 'N/A'}</p>
                        <p><i class="fas fa-bath"></i> <strong>Bathrooms:</strong> ${property.bathrooms || 'N/A'}</p>
                        <p><i class="fas fa-layer-group"></i> <strong>Floor:</strong> ${property.floor || 'N/A'}</p>
                    </div>
                ` : '<p><i class="fas fa-seedling"></i> <strong>Type:</strong> Land</p>'}
                ${property.landArea ? `<p><i class="fas fa-ruler-combined"></i> <strong>Area:</strong> ${property.landArea.toLocaleString()} m²</p>` : ''}
                ${property.photos && property.photos.length > 0 ? `<p><i class="fas fa-images"></i> <strong>Photos:</strong> ${property.photos.length} available</p>` : ''}
                ${property.videos && property.videos.length > 0 ? `<p><i class="fas fa-video"></i> <strong>Videos:</strong> ${property.videos.length} available</p>` : ''}
                <div class="property-price">$${property.price ? property.price.toLocaleString() : '0'}</div>
                <a href="#" class="view-details" data-id="${property.id}">${translations[currentLang].view_details || 'View Details'}</a>
            </div>
        `;
        container.appendChild(propertyCard);
    });
    
    // Add event listeners to view details links
    document.querySelectorAll('#view-container .view-details').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const id = parseInt(this.getAttribute('data-id'));
            showPropertyDetailsPublic(id);
        });
    });
}

// Load dashboard data
function loadDashboardData() {
    // Initialize dashboard navigation - ensure first tab is active
    initializeDashboardNavigation();
    
    // Setup enhanced navigation after initialization
    setTimeout(() => {
        setupDashboardNavigation();
    }, 200);
    
    // Add export/import buttons for CEO
    if (currentUser && currentUser.role === 'ceo') {
        addExportImportButtons();
    }
}

// Load initial data for properties tab (always visible to all users)
loadPropertiesTable();

// Configure dashboard based on user role - but don't load data yet
// Data will be loaded when user clicks on specific tabs
console.log('Dashboard data loaded and navigation configured');

// Initialize dashboard navigation
function initializeDashboardNavigation() {
    // Reset all tabs
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
        content.style.display = 'none';
    });
    
    // Set first tab (Properties) as active
    const firstTab = document.querySelector('.nav-btn[data-tab="properties"]');
    const firstContent = document.getElementById('properties-tab');
    
    if (firstTab) {
        firstTab.classList.add('active');
    }
    if (firstContent) {
        firstContent.classList.add('active');
        firstContent.style.display = 'block';
    }
    
    console.log('Dashboard navigation initialized');
}

// Load properties table in dashboard (Admin access - both CEO and admin can see)
function loadPropertiesTable() {
    const tbody = document.getElementById('properties-table-body');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (properties.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No properties added yet</td></tr>';
        return;
    }
    
    properties.forEach(property => {
        const row = document.createElement('tr');
        
        // Create action buttons based on user role
        let actions = '';
        if (currentUser && currentUser.role === 'ceo') {
            // CEO can edit and delete
            actions = '<button class="btn-edit" onclick="editProperty(' + property.id + ')"><i class="fas fa-edit"></i> Edit</button>' +
                      '<button class="btn-delete" onclick="deleteProperty(' + property.id + ')"><i class="fas fa-trash"></i> Delete</button>';
        } else {
            // Regular admin can only view
            actions = '<em>View Only</em>';
        }
        
        row.innerHTML = '<td>' + (property.name || 'N/A') + '</td>' +
                        '<td>' + (property.place || 'N/A') + '</td>' +
                        '<td>$' + (property.price ? property.price.toLocaleString() : '0') + '</td>' +
                        '<td>' + (property.type ? property.type.charAt(0).toUpperCase() + property.type.slice(1) : 'N/A') + '</td>' +
                        '<td>' + (property.landArea ? property.landArea.toLocaleString() + ' m²' : 'N/A') + '</td>' +
                        '<td>' + actions + '</td>';
        tbody.appendChild(row);
    });
}

// Load transactions table in dashboard
function loadTransactionsTable() {
    const tbody = document.getElementById('transactions-table-body');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (transactions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center;">No transactions recorded yet</td></tr>';
        return;
    }
    
    transactions.forEach(transaction => {
        const row = document.createElement('tr');
        
        // Create action buttons based on user role
        let actions = '';
        if (currentUser && currentUser.role === 'ceo') {
            // CEO can edit and delete transactions
            actions = '<button class="btn-edit" onclick="editTransaction(' + transaction.id + ')"><i class="fas fa-edit"></i> Edit</button>' +
                      '<button class="btn-delete" onclick="deleteTransaction(' + transaction.id + ')"><i class="fas fa-trash"></i> Delete</button>';
        } else {
            // Regular admin can only view
            actions = '<em>View Only</em>';
        }
        
        row.innerHTML = '<td>' + (transaction.buyerName || 'N/A') + '</td>' +
                        '<td>' + (transaction.sellerName || 'N/A') + '</td>' +
                        '<td><a href="tel:' + (transaction.buyerPhoneNumber || 'N/A') + '" style="color: #333; text-decoration: none;">' + (transaction.buyerPhoneNumber || 'N/A') + '</a></td>' +
                        '<td><a href="tel:' + (transaction.sellerPhoneNumber || 'N/A') + '" style="color: #333; text-decoration: none;">' + (transaction.sellerPhoneNumber || 'N/A') + '</a></td>' +
                        '<td>$' + (transaction.price ? transaction.price.toLocaleString() : '0') + '</td>' +
                        '<td>' + (transaction.date || 'N/A') + '</td>' +
                        '<td>' + (transaction.landName || 'N/A') + '</td>' +
                        '<td>' + (transaction.propertyNumberPlace || 'N/A') + '</td>' +
                        '<td>' + actions + '</td>';
        tbody.appendChild(row);
    });
}

// Load contacts table in dashboard
function loadContactsTable() {
    const tbody = document.getElementById('contacts-table-body');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (contacts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">No contacts added yet</td></tr>';
        return;
    }
    
    contacts.forEach(contact => {
        const row = document.createElement('tr');
        row.innerHTML = '<td>' + (contact.name || 'N/A') + '</td>' +
                        '<td>$' + (contact.price ? contact.price.toLocaleString() : '0') + '</td>' +
                        '<td>' + (contact.bank || 'N/A') + '</td>' +
                        '<td>' +
                            '<button class="btn-edit" onclick="editContact(' + contact.id + ')"><i class="fas fa-edit"></i> Edit</button>' +
                            '<button class="btn-delete" onclick="deleteContact(' + contact.id + ')"><i class="fas fa-trash"></i> Delete</button>' +
                        '</td>';
        tbody.appendChild(row);
    });
    
    // Calculate total property value
    const totalPropertyValue = contacts.reduce((sum, contact) => sum + (contact.price || 0), 0);
    
    // Add total row
    const totalRow = document.createElement('tr');
    totalRow.innerHTML = '<td><strong>Total Property Value:</strong></td>' +
                        '<td colspan="3"><strong>$' + totalPropertyValue.toLocaleString() + '</strong></td>';
    tbody.appendChild(totalRow);
}

// Load finances table in dashboard
function loadFinancesTable() {
    const tbody = document.getElementById('finances-table-body');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (finances.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No financial records added yet</td></tr>';
        return;
    }
    
    finances.forEach(finance => {
        const row = document.createElement('tr');
        row.innerHTML = '<td>' + (finance.name || 'N/A') + '</td>' +
                        '<td>$' + (finance.price ? finance.price.toLocaleString() : '0') + '</td>' +
                        '<td>' + (finance.date || 'N/A') + '</td>' +
                        '<td>' + (finance.landName || 'N/A') + '</td>' +
                        '<td>' + (finance.type ? finance.type.charAt(0).toUpperCase() + finance.type.slice(1) : 'N/A') + '</td>' +
                        '<td>' +
                            '<button class="btn-edit" onclick="editFinance(' + finance.id + ')"><i class="fas fa-edit"></i> Edit</button>' +
                            '<button class="btn-delete" onclick="deleteFinance(' + finance.id + ')"><i class="fas fa-trash"></i> Delete</button>' +
                        '</td>';
        tbody.appendChild(row);
    });
    
    // Add total balance row
    const totalBalance = calculateTotalBalance();
    const totalRow = document.createElement('tr');
    totalRow.innerHTML = '<td colspan="4"><strong>Total Balance:</strong></td>' +
                        '<td colspan="2"><strong>$' + totalBalance.toLocaleString() + '</strong></td>';
    tbody.appendChild(totalRow);
}

// Search properties table in dashboard
function searchPropertiesTable(query) {
    if (!query.trim()) {
        loadPropertiesTable();
        return;
    }
    
    const filteredProperties = properties.filter(property => 
        (property.name && property.name.toLowerCase().includes(query.toLowerCase())) ||
        (property.place && property.place.toLowerCase().includes(query.toLowerCase()))
    );
    
    const tbody = document.getElementById('properties-table-body');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (filteredProperties.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No properties found matching your search</td></tr>';
        return;
    }
    
    filteredProperties.forEach(property => {
        const row = document.createElement('tr');
        row.innerHTML = '<td>' + (property.name || 'N/A') + '</td>' +
                        '<td>' + (property.place || 'N/A') + '</td>' +
                        '<td>$' + (property.price ? property.price.toLocaleString() : '0') + '</td>' +
                        '<td>' + (property.type ? property.type.charAt(0).toUpperCase() + property.type.slice(1) : 'N/A') + '</td>' +
                        '<td>' +
                            '<button class="btn-edit" onclick="editProperty(' + property.id + ')"><i class="fas fa-edit"></i> Edit</button>' +
                            '<button class="btn-delete" onclick="deleteProperty(' + property.id + ')"><i class="fas fa-trash"></i> Delete</button>' +
                        '</td>';
        tbody.appendChild(row);
    });
}

// Load transactions table in dashboard
function searchTransactionsTable(query) {
    if (!query.trim()) {
        loadTransactionsTable();
        return;
    }
    
    const filteredTransactions = transactions.filter(transaction => 
        (transaction.buyerName && transaction.buyerName.toLowerCase().includes(query.toLowerCase())) ||
        (transaction.sellerName && transaction.sellerName.toLowerCase().includes(query.toLowerCase())) ||
        (transaction.landName && transaction.landName.toLowerCase().includes(query.toLowerCase())) ||
        (transaction.propertyNumberPlace && transaction.propertyNumberPlace.toLowerCase().includes(query.toLowerCase()))
    );
    
    const tbody = document.getElementById('transactions-table-body');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (filteredTransactions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center;">No transactions found matching your search</td></tr>';
        return;
    }
    
    filteredTransactions.forEach(transaction => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${transaction.buyerName || 'N/A'}</td>
            <td>${transaction.sellerName || 'N/A'}</td>
            <td><a href="tel:${transaction.buyerPhoneNumber}" style="color: #333; text-decoration: none;">${transaction.buyerPhoneNumber || 'N/A'}</a></td>
            <td><a href="tel:${transaction.sellerPhoneNumber}" style="color: #333; text-decoration: none;">${transaction.sellerPhoneNumber || 'N/A'}</a></td>
            <td>$${transaction.price ? transaction.price.toLocaleString() : '0'}</td>
            <td>${transaction.date || 'N/A'}</td>
            <td>${transaction.landName || 'N/A'}</td>
            <td>${transaction.propertyNumberPlace || 'N/A'}</td>
            <td>
                <button class="btn-edit" onclick="editTransaction(${transaction.id})"><i class="fas fa-edit"></i> Edit</button>
                <button class="btn-delete" onclick="deleteTransaction(${transaction.id})"><i class="fas fa-trash"></i> Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Search contacts table in dashboard
function searchContactsTable(query) {
    if (!query.trim()) {
        loadContactsTable();
        return;
    }
    
    const filteredContacts = contacts.filter(contact => 
        contact.name && contact.name.toLowerCase().includes(query.toLowerCase())
    );
    
    const tbody = document.getElementById('contacts-table-body');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (filteredContacts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">No contacts found matching your search</td></tr>';
        return;
    }
    
    filteredContacts.forEach(contact => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${contact.name || 'N/A'}</td>
            <td>$${contact.price ? contact.price.toLocaleString() : '0'}</td>
            <td>${contact.bank || 'N/A'}</td>
            <td>
                <button class="btn-edit" onclick="editContact(${contact.id})"><i class="fas fa-edit"></i> Edit</button>
                <button class="btn-delete" onclick="deleteContact(${contact.id})"><i class="fas fa-trash"></i> Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Search finances table in dashboard
function searchFinancesTable(query) {
    if (!query.trim()) {
        loadFinancesTable();
        return;
    }
    
    const filteredFinances = finances.filter(finance => 
        (finance.name && finance.name.toLowerCase().includes(query.toLowerCase())) ||
        (finance.landName && finance.landName.toLowerCase().includes(query.toLowerCase()))
    );
    
    const tbody = document.getElementById('finances-table-body');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (filteredFinances.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No financial records found matching your search</td></tr>';
        return;
    }
    
    filteredFinances.forEach(finance => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${finance.name || 'N/A'}</td>
            <td>$${finance.price ? finance.price.toLocaleString() : '0'}</td>
            <td>${finance.date || 'N/A'}</td>
            <td>${finance.landName || 'N/A'}</td>
            <td>${finance.type ? finance.type.charAt(0).toUpperCase() + finance.type.slice(1) : 'N/A'}</td>
            <td>
                <button class="btn-edit" onclick="editFinance(${finance.id})"><i class="fas fa-edit"></i> Edit</button>
                <button class="btn-delete" onclick="deleteFinance(${finance.id})"><i class="fas fa-trash"></i> Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Add property
async function addProperty() {
    // Form validation
    const name = document.getElementById('property-name').value.trim();
    const phone = document.getElementById('property-phone').value.trim();
    const place = document.getElementById('property-place').value.trim();
    const priceInput = document.getElementById('property-price').value.trim();
    const type = document.getElementById('property-type').value;
    const description = document.getElementById('property-description').value.trim();
    
    // Validate required fields
    if (!name || !phone || !place || !priceInput || !type || !description) {
        alert('Please fill in all required fields.');
        return;
    }
    
    // Validate price
    const price = parseFloat(priceInput);
    if (isNaN(price) || price <= 0) {
        alert('Please enter a valid price.');
        return;
    }
    
    // Handle file uploads
    const photoFiles = document.getElementById('property-photos').files;
    const videoFiles = document.getElementById('property-videos').files;
    
    // Get land area - required for all property types
    const landAreaInput = document.getElementById('property-land-area').value.trim();
    if (!landAreaInput) {
        alert('Please enter the land area.');
        return;
    }
    
    const landArea = parseFloat(landAreaInput);
    if (isNaN(landArea) || landArea <= 0) {
        alert('Please enter a valid land area.');
        return;
    }
    
    let bedrooms = null;
    let bathrooms = null;
    let floor = null;
    
    if (type !== 'land') {
        const bedroomsInput = document.getElementById('property-bedrooms').value.trim();
        const bathroomsInput = document.getElementById('property-bathrooms').value.trim();
        const floorInput = document.getElementById('property-floor').value.trim();
        
        if (bedroomsInput) bedrooms = parseInt(bedroomsInput);
        if (bathroomsInput) bathrooms = parseInt(bathroomsInput);
        if (floorInput) floor = parseInt(floorInput);
        
        // Validate numeric fields for house properties
        if (bedroomsInput && (isNaN(bedrooms) || bedrooms <= 0)) {
            alert('Please enter a valid number of bedrooms.');
            return;
        }
        
        if (bathroomsInput && (isNaN(bathrooms) || bathrooms <= 0)) {
            alert('Please enter a valid number of bathrooms.');
            return;
        }
        
        if (floorInput && (isNaN(floor) || floor <= 0)) {
            alert('Please enter a valid floor number.');
            return;
        }
    }
    
    // Convert uploaded files to data URLs
    const photoUrls = [];
    const videoUrls = [];
    
    // Process photo files
    for (let i = 0; i < photoFiles.length; i++) {
        try {
            const dataUrl = await fileToDataUrl(photoFiles[i]);
            photoUrls.push(dataUrl);
        } catch (error) {
            console.error('Error processing photo file:', error);
            alert('Error processing photo file. Please try again.');
            return;
        }
    }
    
    // Process video files
    for (let i = 0; i < videoFiles.length; i++) {
        try {
            const dataUrl = await fileToDataUrl(videoFiles[i]);
            videoUrls.push(dataUrl);
        } catch (error) {
            console.error('Error processing video file:', error);
            alert('Error processing video file. Please try again.');
            return;
        }
    }
    
    // If no photos were uploaded, use sample images
    if (photoUrls.length === 0) {
        photoUrls.push(
            "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80",
            "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1153&q=80"
        );
    }
    
    // Generate a unique ID for the new property
    const newId = properties.length > 0 ? Math.max(...properties.map(p => p.id)) + 1 : 1;
    
    const newProperty = {
        id: newId,
        name,
        phoneNumber: phone,
        place,
        price,
        type,
        bedrooms,
        bathrooms,
        floor,
        landArea,
        description,
        photos: photoUrls,
        videos: videoUrls,
        createdAt: new Date().toISOString()
    };
    
    // Add the new property to the properties array
    properties.push(newProperty);
    
    // Update all relevant UI components
    loadProperties();
    loadPropertiesTable();
    loadViewSection();
    
    // Save to localStorage with error handling
    try {
        localStorage.setItem('properties', JSON.stringify(properties));
        console.log('Property saved successfully with ID:', newId);
        
        // Show success message
        alert('Property added successfully!');
    } catch (error) {
        console.error('Error saving property to localStorage:', error);
        // Even if localStorage fails, we still show success since the property is in memory
        alert('Property added successfully! Note: There was an issue saving to permanent storage.');
    }
    
    // Reset form and close modal
    document.getElementById('add-property-form').reset();
    addPropertyModal.style.display = 'none';
    
    // Reset house fields visibility
    document.getElementById('house-fields').style.display = 'none';
}

// Edit property
function editProperty(id) {
    const property = properties.find(p => p.id === id);
    if (!property) {
        alert('Property not found');
        return;
    }

    // Populate the edit form with existing data
    document.getElementById('edit-property-id').value = property.id;
    document.getElementById('edit-property-name').value = property.name || '';
    document.getElementById('edit-property-phone').value = property.phoneNumber || '';
    document.getElementById('edit-property-place').value = property.place || '';
    document.getElementById('edit-property-price').value = property.price || '';
    document.getElementById('edit-property-type').value = property.type || '';
    document.getElementById('edit-property-description').value = property.description || '';
    document.getElementById('edit-property-land-area').value = property.landArea || '';
    
    // Handle house-specific fields
    if (property.type === 'land') {
        document.getElementById('edit-house-fields').style.display = 'none';
    } else {
        document.getElementById('edit-property-bedrooms').value = property.bedrooms || '';
        document.getElementById('edit-property-bathrooms').value = property.bathrooms || '';
        document.getElementById('edit-property-floor').value = property.floor || '';
        document.getElementById('edit-house-fields').style.display = 'block';
    }

    // Show the edit modal
    editPropertyModal.style.display = 'block';
}

// Update property
async function updateProperty(e) {
    e.preventDefault();
    
    // Form validation
    const id = parseInt(document.getElementById('edit-property-id').value);
    const name = document.getElementById('edit-property-name').value.trim();
    const phone = document.getElementById('edit-property-phone').value.trim();
    const place = document.getElementById('edit-property-place').value.trim();
    const priceInput = document.getElementById('edit-property-price').value.trim();
    const type = document.getElementById('edit-property-type').value;
    const description = document.getElementById('edit-property-description').value.trim();
    
    // Validate required fields
    if (!name || !phone || !place || !priceInput || !type || !description) {
        alert('Please fill in all required fields.');
        return;
    }
    
    // Validate price
    const price = parseFloat(priceInput);
    if (isNaN(price) || price <= 0) {
        alert('Please enter a valid price.');
        return;
    }
    
    // Get land area - required for all property types
    const landAreaInput = document.getElementById('edit-property-land-area').value.trim();
    if (!landAreaInput) {
        alert('Please enter the land area.');
        return;
    }
    
    const landArea = parseFloat(landAreaInput);
    if (isNaN(landArea) || landArea <= 0) {
        alert('Please enter a valid land area.');
        return;
    }
    
    let bedrooms = null;
    let bathrooms = null;
    let floor = null;
    
    if (type !== 'land') {
        const bedroomsInput = document.getElementById('edit-property-bedrooms').value.trim();
        const bathroomsInput = document.getElementById('edit-property-bathrooms').value.trim();
        const floorInput = document.getElementById('edit-property-floor').value.trim();
        
        if (bedroomsInput) bedrooms = parseInt(bedroomsInput);
        if (bathroomsInput) bathrooms = parseInt(bathroomsInput);
        if (floorInput) floor = parseInt(floorInput);
        
        // Validate numeric fields for house properties
        if (bedroomsInput && (isNaN(bedrooms) || bedrooms <= 0)) {
            alert('Please enter a valid number of bedrooms.');
            return;
        }
        
        if (bathroomsInput && (isNaN(bathrooms) || bathrooms <= 0)) {
            alert('Please enter a valid number of bathrooms.');
            return;
        }
        
        if (floorInput && (isNaN(floor) || floor <= 0)) {
            alert('Please enter a valid floor number.');
            return;
        }
    }
    
    // Find the property to update
    const propertyIndex = properties.findIndex(p => p.id === id);
    if (propertyIndex === -1) {
        alert('Property not found.');
        return;
    }
    
    // Preserve existing media if not updated
    const existingPhotos = properties[propertyIndex].photos || [];
    const existingVideos = properties[propertyIndex].videos || [];
    
    // Handle file uploads (if new files are selected, they replace existing ones)
    const photoFiles = document.getElementById('edit-property-photos').files;
    const videoFiles = document.getElementById('edit-property-videos').files;
    
    let photoUrls = existingPhotos;
    let videoUrls = existingVideos;
    
    // Process new photo files if any are selected
    if (photoFiles.length > 0) {
        photoUrls = [];
        for (let i = 0; i < photoFiles.length; i++) {
            try {
                const dataUrl = await fileToDataUrl(photoFiles[i]);
                photoUrls.push(dataUrl);
            } catch (error) {
                console.error('Error processing photo file:', error);
                alert('Error processing photo file. Please try again.');
                return;
            }
        }
    }
    
    // Process new video files if any are selected
    if (videoFiles.length > 0) {
        videoUrls = [];
        for (let i = 0; i < videoFiles.length; i++) {
            try {
                const dataUrl = await fileToDataUrl(videoFiles[i]);
                videoUrls.push(dataUrl);
            } catch (error) {
                console.error('Error processing video file:', error);
                alert('Error processing video file. Please try again.');
                return;
            }
        }
    }
    
    // Update the property with new data
    properties[propertyIndex] = {
        id,
        name,
        phoneNumber: phone,
        place,
        price,
        type,
        bedrooms,
        bathrooms,
        floor,
        landArea,
        description,
        photos: photoUrls,
        videos: videoUrls,
        createdAt: properties[propertyIndex].createdAt, // Preserve creation date
        updatedAt: new Date().toISOString() // Add update timestamp
    };
    
    // Update all relevant UI components
    loadProperties();
    loadPropertiesTable();
    loadViewSection();
    
    // Save to localStorage with error handling
    try {
        localStorage.setItem('properties', JSON.stringify(properties));
        console.log('Property updated successfully with ID:', id);
        
        // Show success message
        alert('Property updated successfully!');
    } catch (error) {
        console.error('Error saving property to localStorage:', error);
        // Even if localStorage fails, we still show success since the property is in memory
        alert('Property updated successfully! Note: There was an issue saving to permanent storage.');
    }
    
    // Close modal
    editPropertyModal.style.display = 'none';
}

// Delete property
function deleteProperty(id) {
    if (!confirm('Are you sure you want to delete this property? This action cannot be undone.')) {
        return;
    }
    
    // Find the property to delete
    const propertyIndex = properties.findIndex(p => p.id === id);
    if (propertyIndex === -1) {
        alert('Property not found.');
        return;
    }
    
    // Remove the property from the array
    properties.splice(propertyIndex, 1);
    
    // Update all relevant UI components
    loadProperties();
    loadPropertiesTable();
    loadViewSection();
    
    // Save to localStorage with error handling
    try {
        localStorage.setItem('properties', JSON.stringify(properties));
        console.log('Property deleted successfully with ID:', id);
        
        // Show success message
        alert('Property deleted successfully!');
    } catch (error) {
        console.error('Error saving property to localStorage:', error);
        // Even if localStorage fails, we still show success since the property is removed from memory
        alert('Property deleted successfully! Note: There was an issue saving to permanent storage.');
    }
}

// Add transaction
async function addTransaction() {
    // Form validation
    const buyerName = document.getElementById('buyer-name').value.trim();
    const sellerName = document.getElementById('seller-name').value.trim();
    const buyerPhone = document.getElementById('buyer-phone').value.trim();
    const sellerPhone = document.getElementById('seller-phone').value.trim();
    const priceInput = document.getElementById('transaction-price').value.trim();
    const date = document.getElementById('transaction-date').value;
    const propertyPlace = document.getElementById('property-name-transaction').value.trim();
    
    // Validate required fields
    if (!buyerName || !sellerName || !buyerPhone || !sellerPhone || !priceInput || !date || !propertyPlace) {
        alert('Please fill in all required fields.');
        return;
    }
    
    // Validate price
    const price = parseFloat(priceInput);
    if (isNaN(price) || price <= 0) {
        alert('Please enter a valid price.');
        return;
    }
    
    const newTransaction = {
        id: transactions.length > 0 ? Math.max(...transactions.map(t => t.id)) + 1 : 1,
        buyerName,
        sellerName,
        buyerPhoneNumber: buyerPhone,
        sellerPhoneNumber: sellerPhone,
        price,
        date,
        landName: propertyPlace,
        propertyNumberPlace: document.getElementById('property-number-place').value
    };
    
    transactions.push(newTransaction);
    loadTransactionsTable();
    
    // Save to localStorage
    try {
        localStorage.setItem('transactions', JSON.stringify(transactions));
        console.log('Transaction saved successfully');
    } catch (error) {
        console.error('Error saving transaction to localStorage:', error);
        alert('Transaction added to UI but there was an error saving to localStorage.');
    }
    
    // Reset form and close modal
    document.getElementById('add-transaction-form').reset();
    addTransactionModal.style.display = 'none';
    
    alert('Transaction added successfully!');
}

// Edit transaction
function editTransaction(id) {
    const transaction = transactions.find(t => t.id === id);
    if (!transaction) {
        alert('Transaction not found');
        return;
    }

    // Populate the edit form with existing data
    document.getElementById('edit-transaction-id').value = transaction.id;
    document.getElementById('edit-buyer-name').value = transaction.buyerName || '';
    document.getElementById('edit-seller-name').value = transaction.sellerName || '';
    document.getElementById('edit-buyer-phone').value = transaction.buyerPhoneNumber || '';
    document.getElementById('edit-seller-phone').value = transaction.sellerPhoneNumber || '';
    document.getElementById('edit-transaction-price').value = transaction.price || '';
    document.getElementById('edit-transaction-date').value = transaction.date || '';
    document.getElementById('edit-property-name-transaction').value = transaction.landName || '';
    document.getElementById('edit-property-number-place').value = transaction.propertyNumberPlace || '';

    // Show the edit modal
    editTransactionModal.style.display = 'block';
}

// Update transaction
async function updateTransaction(e) {
    e.preventDefault();
    
    // Form validation
    const id = parseInt(document.getElementById('edit-transaction-id').value);
    const buyerName = document.getElementById('edit-buyer-name').value.trim();
    const sellerName = document.getElementById('edit-seller-name').value.trim();
    const buyerPhone = document.getElementById('edit-buyer-phone').value.trim();
    const sellerPhone = document.getElementById('edit-seller-phone').value.trim();
    const priceInput = document.getElementById('edit-transaction-price').value.trim();
    const date = document.getElementById('edit-transaction-date').value;
    const propertyPlace = document.getElementById('edit-property-name-transaction').value.trim();
    
    // Validate required fields
    if (!buyerName || !sellerName || !buyerPhone || !sellerPhone || !priceInput || !date || !propertyPlace) {
        alert('Please fill in all required fields.');
        return;
    }
    
    // Validate price
    const price = parseFloat(priceInput);
    if (isNaN(price) || price <= 0) {
        alert('Please enter a valid price.');
        return;
    }
    
    // Find and update the transaction
    const transactionIndex = transactions.findIndex(t => t.id === id);
    if (transactionIndex !== -1) {
        transactions[transactionIndex] = {
            ...transactions[transactionIndex],
            buyerName,
            sellerName,
            buyerPhoneNumber: buyerPhone,
            sellerPhoneNumber: sellerPhone,
            price,
            date,
            landName: propertyPlace,
            propertyNumberPlace: document.getElementById('edit-property-number-place').value
        };
        
        // Update the UI
        loadTransactionsTable();
        
        // Save to localStorage
        try {
            localStorage.setItem('transactions', JSON.stringify(transactions));
            console.log('Transaction updated successfully');
        } catch (error) {
            console.error('Error updating transaction in localStorage:', error);
            alert('Transaction updated in UI but there was an error saving to localStorage.');
        }
        
        // Close the modal
        editTransactionModal.style.display = 'none';
        alert('Transaction updated successfully!');
    }
}

// Delete transaction
async function deleteTransaction(id) {
    if (confirm('Are you sure you want to delete this transaction? This action cannot be undone.')) {
        transactions = transactions.filter(transaction => transaction.id !== id);
        loadTransactionsTable();
        
        // Delete from localStorage
        try {
            localStorage.setItem('transactions', JSON.stringify(transactions));
            console.log('Transaction deleted successfully');
        } catch (error) {
            console.error('Error deleting transaction from localStorage:', error);
            alert('Transaction removed from UI but there was an error deleting from localStorage.');
        }
        
        alert('Transaction deleted successfully!');
    }
}

// Add contact
async function addContact() {
    // Form validation
    const name = document.getElementById('contact-name').value.trim();
    const priceInput = document.getElementById('contact-price').value.trim();
    
    // Validate required fields
    if (!name || !priceInput) {
        alert('Please fill in all required fields.');
        return;
    }
    
    // Validate price
    const price = parseFloat(priceInput);
    if (isNaN(price) || price <= 0) {
        alert('Please enter a valid price.');
        return;
    }
    
    const newContact = {
        id: contacts.length > 0 ? Math.max(...contacts.map(c => c.id)) + 1 : 1,
        name,
        price,
        bank: document.getElementById('contact-bank').value
    };
    
    contacts.push(newContact);
    loadContactsTable();
    
    // Save to localStorage
    try {
        localStorage.setItem('contacts', JSON.stringify(contacts));
        console.log('Contact saved successfully');
    } catch (error) {
        console.error('Error saving contact to localStorage:', error);
        alert('Contact added to UI but there was an error saving to localStorage.');
    }
    
    // Reset form and close modal
    document.getElementById('add-contact-form').reset();
    addContactModal.style.display = 'none';
    
    alert('Contact added successfully!');
}

// Edit contact
function editContact(id) {
    const contact = contacts.find(c => c.id === id);
    if (!contact) {
        alert('Contact not found');
        return;
    }

    // Populate the edit form with existing data
    document.getElementById('edit-contact-id').value = contact.id;
    document.getElementById('edit-contact-name').value = contact.name || '';
    document.getElementById('edit-contact-price').value = contact.price || '';
    document.getElementById('edit-contact-bank').value = contact.bank || '';

    // Show the edit modal
    editContactModal.style.display = 'block';
}

// Update contact
async function updateContact(e) {
    e.preventDefault();
    
    // Form validation
    const id = parseInt(document.getElementById('edit-contact-id').value);
    const name = document.getElementById('edit-contact-name').value.trim();
    const priceInput = document.getElementById('edit-contact-price').value.trim();
    
    // Validate required fields
    if (!name || !priceInput) {
        alert('Please fill in all required fields.');
        return;
    }
    
    // Validate price
    const price = parseFloat(priceInput);
    if (isNaN(price) || price <= 0) {
        alert('Please enter a valid price.');
        return;
    }
    
    // Find and update the contact
    const contactIndex = contacts.findIndex(c => c.id === id);
    if (contactIndex !== -1) {
        contacts[contactIndex] = {
            ...contacts[contactIndex],
            name,
            price,
            bank: document.getElementById('edit-contact-bank').value
        };
        
        // Update the UI
        loadContactsTable();
        
        // Save to localStorage
        try {
            localStorage.setItem('contacts', JSON.stringify(contacts));
            console.log('Contact updated successfully');
        } catch (error) {
            console.error('Error updating contact in localStorage:', error);
            alert('Contact updated in UI but there was an error saving to localStorage.');
        }
        
        // Close the modal
        editContactModal.style.display = 'none';
        alert('Contact updated successfully!');
    }
}

// Delete contact
async function deleteContact(id) {
    if (confirm('Are you sure you want to delete this contact? This action cannot be undone.')) {
        contacts = contacts.filter(contact => contact.id !== id);
        loadContactsTable();
        
        // Delete from localStorage
        try {
            localStorage.setItem('contacts', JSON.stringify(contacts));
            console.log('Contact deleted successfully');
        } catch (error) {
            console.error('Error deleting contact from localStorage:', error);
            alert('Contact removed from UI but there was an error deleting from localStorage.');
        }
        
        alert('Contact deleted successfully!');
    }
}

// Add finance record
async function addFinance() {
    // Form validation
    const name = document.getElementById('finance-name').value.trim();
    const priceInput = document.getElementById('finance-price').value.trim();
    const date = document.getElementById('finance-date').value;
    const propertyPlace = document.getElementById('property-name-finance').value.trim();
    const type = document.getElementById('finance-type').value;
    
    // Validate required fields
    if (!name || !priceInput || !date || !propertyPlace || !type) {
        alert('Please fill in all required fields.');
        return;
    }
    
    // Validate price
    const price = parseFloat(priceInput);
    if (isNaN(price) || price <= 0) {
        alert('Please enter a valid price.');
        return;
    }
    
    // Validate finance type
    if (type !== 'deposit' && type !== 'withdrawal') {
        alert('Please select a valid record type.');
        return;
    }
    
    const newFinance = {
        id: finances.length > 0 ? Math.max(...finances.map(f => f.id)) + 1 : 1,
        name,
        price,
        date,
        landName: propertyPlace,
        type
    };
    
    finances.push(newFinance);
    loadFinancesTable();
    
    // Save to localStorage
    try {
        localStorage.setItem('finances', JSON.stringify(finances));
        console.log('Financial record saved successfully');
    } catch (error) {
        console.error('Error saving finance record to localStorage:', error);
        alert('Financial record added to UI but there was an error saving to localStorage.');
    }
    
    // Reset form and close modal
    document.getElementById('add-finance-form').reset();
    addFinanceModal.style.display = 'none';
    
    alert('Financial record added successfully!');
}

// Function to calculate total balance
function calculateTotalBalance() {
    let total = 0;
    finances.forEach(finance => {
        if (finance.type === 'deposit') {
            total += finance.price || 0;
        } else if (finance.type === 'withdrawal') {
            total -= finance.price || 0;
        }
    });
    return total;
}

// Edit finance
function editFinance(id) {
    const finance = finances.find(f => f.id === id);
    if (!finance) {
        alert('Financial record not found');
        return;
    }

    // Populate the edit form with existing data
    document.getElementById('edit-finance-id').value = finance.id;
    document.getElementById('edit-finance-name').value = finance.name || '';
    document.getElementById('edit-finance-price').value = finance.price || '';
    document.getElementById('edit-finance-date').value = finance.date || '';
    document.getElementById('edit-property-name-finance').value = finance.landName || '';
    document.getElementById('edit-finance-type').value = finance.type || '';

    // Show the edit modal
    editFinanceModal.style.display = 'block';
}

// Update finance
async function updateFinance(e) {
    e.preventDefault();
    
    // Form validation
    const id = parseInt(document.getElementById('edit-finance-id').value);
    const name = document.getElementById('edit-finance-name').value.trim();
    const priceInput = document.getElementById('edit-finance-price').value.trim();
    const date = document.getElementById('edit-finance-date').value;
    const propertyPlace = document.getElementById('edit-property-name-finance').value.trim();
    const type = document.getElementById('edit-finance-type').value;
    
    // Validate required fields
    if (!name || !priceInput || !date || !propertyPlace || !type) {
        alert('Please fill in all required fields.');
        return;
    }
    
    // Validate price
    const price = parseFloat(priceInput);
    if (isNaN(price) || price <= 0) {
        alert('Please enter a valid price.');
        return;
    }
    
    // Validate finance type
    if (type !== 'deposit' && type !== 'withdrawal') {
        alert('Please select a valid record type.');
        return;
    }
    
    // Find and update the finance record
    const financeIndex = finances.findIndex(f => f.id === id);
    if (financeIndex !== -1) {
        finances[financeIndex] = {
            ...finances[financeIndex],
            name,
            price,
            date,
            landName: propertyPlace,
            type
        };
        
        // Update the UI
        loadFinancesTable();
        
        // Save to localStorage
        try {
            localStorage.setItem('finances', JSON.stringify(finances));
            console.log('Financial record updated successfully');
        } catch (error) {
            console.error('Error updating finance record in localStorage:', error);
            alert('Financial record updated in UI but there was an error saving to localStorage.');
        }
        
        // Close the modal
        editFinanceModal.style.display = 'none';
        alert('Financial record updated successfully!');
    }
}

// Delete finance
async function deleteFinance(id) {
    if (confirm('Are you sure you want to delete this finance record? This action cannot be undone.')) {
        finances = finances.filter(finance => finance.id !== id);
        loadFinancesTable();
        
        // Delete from localStorage
        try {
            localStorage.setItem('finances', JSON.stringify(finances));
            console.log('Finance record deleted successfully');
        } catch (error) {
            console.error('Error deleting finance record from localStorage:', error);
            alert('Finance record removed from UI but there was an error deleting from localStorage.');
        }
        
        alert('Finance record deleted successfully!');
    }
}

// Submit registration request
function registerAdmin() {
    // Get form values
    const fullName = document.getElementById('reg-fullname').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const username = document.getElementById('reg-username').value.trim();
    const password = document.getElementById('reg-password').value.trim();
    const confirmPassword = document.getElementById('reg-confirm-password').value.trim();
    const role = document.getElementById('reg-role').value;
    
    // Validation
    if (!fullName || !email || !username || !password || !confirmPassword || !role) {
        alert('Please fill in all required fields.');
        return;
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        alert('Please enter a valid email address.');
        return;
    }
    
    // Username validation
    if (username.length < 3) {
        alert('Username must be at least 3 characters long.');
        return;
    }
    
    // Password validation
    if (password.length < 6) {
        alert('Password must be at least 6 characters long.');
        return;
    }
    
    // Confirm password
    if (password !== confirmPassword) {
        alert('Passwords do not match.');
        return;
    }
    
    // Check if username already exists in approved accounts
    const existingAdmin = adminAccounts.find(account => account.username === username);
    if (existingAdmin) {
        alert('Username already exists. Please choose a different username.');
        return;
    }
    
    // Check if username already exists in pending requests
    const existingRequest = registrationRequests.find(request => 
        request.username === username && request.status === 'pending'
    );
    if (existingRequest) {
        alert('A registration request with this username is already pending approval.');
        return;
    }
    
    // Check if email already exists
    const existingEmail = adminAccounts.find(account => account.email === email);
    const existingEmailRequest = registrationRequests.find(request => 
        request.email === email && request.status === 'pending'
    );
    if (existingEmail || existingEmailRequest) {
        alert('Email already exists or has a pending request. Please use a different email address.');
        return;
    }
    
    // Create new registration request
    const newRequest = {
        id: registrationRequests.length > 0 ? Math.max(...registrationRequests.map(r => r.id)) + 1 : 1,
        fullName,
        email,
        username,
        password,
        role,
        status: 'pending',
        requestDate: new Date().toISOString(),
        reviewedBy: null,
        reviewDate: null
    };
    
    // Add to registration requests
    registrationRequests.push(newRequest);
    
    // Save to localStorage
    try {
        localStorage.setItem('registrationRequests', JSON.stringify(registrationRequests));
        console.log('Registration request submitted successfully');
    } catch (error) {
        console.error('Error saving registration request to localStorage:', error);
        alert('Registration request submitted but there was an error saving to localStorage.');
        return;
    }
    
    // Reset form and close modal
    document.getElementById('register-form').reset();
    registerModal.style.display = 'none';
    
    alert(`Registration request submitted successfully!

Your request has been sent to the CEO for approval.
You will be notified once your account is approved.

Full Name: ${fullName}
Username: ${username}
Role: ${role.charAt(0).toUpperCase() + role.slice(1)}`);
}

// Load registration requests table
function loadRegistrationRequestsTable() {
    const tbody = document.getElementById('registrations-table-body');
    const pendingCount = document.getElementById('pending-requests-count');
    
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (registrationRequests.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 20px; color: #7f8c8d;">No registration requests found.</td></tr>';
        if (pendingCount) pendingCount.textContent = '0';
        return;
    }
    
    // Count pending requests
    const pendingRequestsCount = registrationRequests.filter(request => request.status === 'pending').length;
    if (pendingCount) pendingCount.textContent = pendingRequestsCount;
    
    registrationRequests.forEach(request => {
        const row = document.createElement('tr');
        const requestDate = new Date(request.requestDate).toLocaleDateString();
        
        let statusBadge = '';
        let actions = '';
        
        switch (request.status) {
            case 'pending':
                statusBadge = '<span class="status-pending">Pending</span>';
                actions = `
                    <button class="btn-approve" onclick="approveRegistration(${request.id})"><i class="fas fa-check"></i> Approve</button>
                    <button class="btn-reject" onclick="rejectRegistration(${request.id})"><i class="fas fa-times"></i> Reject</button>
                `;
                break;
            case 'approved':
                statusBadge = '<span class="status-approved">Approved</span>';
                actions = '<em>Account Created</em>';
                break;
            case 'rejected':
                statusBadge = '<span class="status-rejected">Rejected</span>';
                actions = '<em>Request Rejected</em>';
                break;
        }
        
        row.innerHTML = `
            <td>${request.fullName}</td>
            <td>${request.email}</td>
            <td>${request.username}</td>
            <td>${request.role.charAt(0).toUpperCase() + request.role.slice(1)}</td>
            <td>${requestDate}</td>
            <td>${statusBadge}</td>
            <td>${actions}</td>
        `;
        tbody.appendChild(row);
    });
}

// Approve registration request
function approveRegistration(requestId) {
    const request = registrationRequests.find(r => r.id === requestId);
    if (!request) {
        alert('Registration request not found.');
        return;
    }
    
    if (request.status !== 'pending') {
        alert('This request has already been processed.');
        return;
    }
    
    if (confirm(`Approve registration request for ${request.fullName} (${request.username})?`)) {
        // Create admin account
        const newAdmin = {
            id: adminAccounts.length > 0 ? Math.max(...adminAccounts.map(a => a.id)) + 1 : 1,
            fullName: request.fullName,
            email: request.email,
            username: request.username,
            password: request.password,
            role: request.role,
            createdAt: new Date().toISOString(),
            approvedBy: 'CEO',
            originalRequestId: request.id
        };
        
        adminAccounts.push(newAdmin);
        
        // Update request status
        request.status = 'approved';
        request.reviewedBy = 'CEO';
        request.reviewDate = new Date().toISOString();
        
        // Save both arrays to localStorage
        try {
            localStorage.setItem('adminAccounts', JSON.stringify(adminAccounts));
            localStorage.setItem('registrationRequests', JSON.stringify(registrationRequests));
            
            loadRegistrationRequestsTable();
            alert(`Registration approved successfully!\n\nNew admin account created for ${request.fullName}.`);
        } catch (error) {
            console.error('Error saving approval to localStorage:', error);
            alert('Error processing approval. Please try again.');
        }
    }
}

// Reject registration request
function rejectRegistration(requestId) {
    const request = registrationRequests.find(r => r.id === requestId);
    if (!request) {
        alert('Registration request not found.');
        return;
    }
    
    if (request.status !== 'pending') {
        alert('This request has already been processed.');
        return;
    }
    
    const reason = prompt(`Reject registration request for ${request.fullName} (${request.username})?\n\nPlease provide a reason (optional):`);
    
    if (reason !== null) { // User didn't cancel
        // Update request status
        request.status = 'rejected';
        request.reviewedBy = 'CEO';
        request.reviewDate = new Date().toISOString();
        request.rejectionReason = reason || 'No reason provided';
        
        // Save to localStorage
        try {
            localStorage.setItem('registrationRequests', JSON.stringify(registrationRequests));
            
            loadRegistrationRequestsTable();
            alert(`Registration request rejected.`);
        } catch (error) {
            console.error('Error saving rejection to localStorage:', error);
            alert('Error processing rejection. Please try again.');
        }
    }
}

// Logout function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        // Clear current user
        currentUser = null;
        
        // Hide dashboard
        const dashboardModal = document.getElementById('dashboard-modal');
        if (dashboardModal) dashboardModal.style.display = 'none';
        
        // Hide Properties section (View should be visible for everyone)
        const propertiesSection = document.getElementById('properties');
        const propertiesNav = document.getElementById('properties-nav');
        const viewSection = document.getElementById('view');
        
        if (propertiesSection) propertiesSection.style.display = 'none';
        if (propertiesNav) propertiesNav.style.display = 'none';
        // Ensure View section is visible for public users
        if (viewSection) viewSection.style.display = 'block';
        
        // Clear form data
        const loginForm = document.getElementById('login-form');
        if (loginForm) loginForm.reset();
        
        // Refresh property displays to hide names for non-logged-in users
        loadViewSection();
        loadProperties(); // Refresh Featured Properties section
        
        alert('You have been logged out successfully.');
    }
}

// Function to export all website data
function exportAllData() {
    try {
        // Get all data from localStorage
        const data = {
            properties: JSON.parse(localStorage.getItem('properties')) || [],
            transactions: JSON.parse(localStorage.getItem('transactions')) || [],
            contacts: JSON.parse(localStorage.getItem('contacts')) || [],
            finances: JSON.parse(localStorage.getItem('finances')) || [],
            adminAccounts: JSON.parse(localStorage.getItem('adminAccounts')) || [],
            registrationRequests: JSON.parse(localStorage.getItem('registrationRequests')) || [],
            dailyVisits: JSON.parse(localStorage.getItem('dailyVisits')) || {}
        };
        
        // Create a data blob
        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        
        // Create download link
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `zakho-realestate-data-${new Date().toISOString().slice(0, 10)}.json`;
        
        // Trigger download
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Clean up
        URL.revokeObjectURL(url);
        
        alert('All website data has been exported successfully!');
    } catch (error) {
        console.error('Error exporting data:', error);
        alert('Error exporting data. Please check the console for details.');
    }
}

// Function to import data (for backup restoration)
function importDataFromFile(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            
            // Restore each data category
            if (data.properties) {
                localStorage.setItem('properties', JSON.stringify(data.properties));
                properties = data.properties;
            }
            
            if (data.transactions) {
                localStorage.setItem('transactions', JSON.stringify(data.transactions));
                transactions = data.transactions;
            }
            
            if (data.contacts) {
                localStorage.setItem('contacts', JSON.stringify(data.contacts));
                contacts = data.contacts;
            }
            
            if (data.finances) {
                localStorage.setItem('finances', JSON.stringify(data.finances));
                finances = data.finances;
            }
            
            if (data.adminAccounts) {
                localStorage.setItem('adminAccounts', JSON.stringify(data.adminAccounts));
                adminAccounts = data.adminAccounts;
            }
            
            if (data.registrationRequests) {
                localStorage.setItem('registrationRequests', JSON.stringify(data.registrationRequests));
                registrationRequests = data.registrationRequests;
            }
            
            if (data.dailyVisits) {
                localStorage.setItem('dailyVisits', JSON.stringify(data.dailyVisits));
            }
            
            // Refresh the UI
            loadProperties();
            loadViewSection();
            loadPropertiesTable();
            loadTransactionsTable();
            loadContactsTable();
            loadFinancesTable();
            loadRegistrationRequestsTable();
            
            alert('Data imported successfully! The page will now reload to apply changes.');
            location.reload();
        } catch (error) {
            console.error('Error importing data:', error);
            alert('Error importing data. Please make sure the file is a valid JSON backup.');
        }
    };
    reader.readAsText(file);
}

// Add export/import buttons for CEO
function addExportImportButtons() {
    // Check if buttons already exist to prevent duplicates
    if (document.getElementById('export-data-btn') || document.getElementById('import-data-btn')) {
        return;
    }
    
    const dashboardHeader = document.querySelector('#properties-tab .dashboard-header');
    if (!dashboardHeader) return;
    
    // Create export button
    const exportBtn = document.createElement('button');
    exportBtn.id = 'export-data-btn';
    exportBtn.className = 'btn-primary';
    exportBtn.innerHTML = '<i class="fas fa-file-export"></i> Export Data';
    exportBtn.style.marginLeft = '10px';
    exportBtn.addEventListener('click', exportData);
    
    // Create import button
    const importBtn = document.createElement('button');
    importBtn.id = 'import-data-btn';
    importBtn.className = 'btn-primary';
    importBtn.innerHTML = '<i class="fas fa-file-import"></i> Import Data';
    importBtn.style.marginLeft = '10px';
    importBtn.addEventListener('click', importData);
    
    // Add buttons to the dashboard header
    dashboardHeader.appendChild(exportBtn);
    dashboardHeader.appendChild(importBtn);
}

// Export all data as JSON
function exportData() {
    const data = {
        properties: properties,
        transactions: transactions,
        contacts: contacts,
        finances: finances,
        adminAccounts: adminAccounts,
        registrationRequests: registrationRequests
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = 'zakho-real-estate-backup.json';
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    alert('Data exported successfully!');
}

// Import data from JSON file
function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = e => {
        const file = e.target.files[0];
        const reader = new FileReader();
        
        reader.onload = function(event) {
            try {
                const data = JSON.parse(event.target.result);
                
                // Confirm with user before importing
                if (!confirm('This will replace all current data. Are you sure you want to proceed?')) {
                    return;
                }
                
                // Update data arrays
                if (data.properties) properties = data.properties;
                if (data.transactions) transactions = data.transactions;
                if (data.contacts) contacts = data.contacts;
                if (data.finances) finances = data.finances;
                if (data.adminAccounts) adminAccounts = data.adminAccounts;
                if (data.registrationRequests) registrationRequests = data.registrationRequests;
                
                // Save to localStorage
                try {
                    if (data.properties) localStorage.setItem('properties', JSON.stringify(properties));
                    if (data.transactions) localStorage.setItem('transactions', JSON.stringify(transactions));
                    if (data.contacts) localStorage.setItem('contacts', JSON.stringify(contacts));
                    if (data.finances) localStorage.setItem('finances', JSON.stringify(finances));
                    if (data.adminAccounts) localStorage.setItem('adminAccounts', JSON.stringify(adminAccounts));
                    if (data.registrationRequests) localStorage.setItem('registrationRequests', JSON.stringify(registrationRequests));
                    
                    // Update UI
                    loadProperties();
                    loadPropertiesTable();
                    loadViewSection();
                    loadDashboardData();
                    
                    alert('Data imported successfully!');
                } catch (error) {
                    console.error('Error saving imported data to localStorage:', error);
                    alert('Error saving imported data. Please try again.');
                }
            } catch (error) {
                console.error('Error parsing imported data:', error);
                alert('Invalid data file. Please select a valid JSON backup file.');
            }
        };
        
        reader.readAsText(file);
    };
    
    input.click();
}

// Add export/import functionality to the dashboard
function addExportImportButtons() {
    // Add export button to dashboard
    const dashboardHeader = document.querySelector('.dashboard-header-top');
    if (dashboardHeader) {
        // Check if buttons already exist to prevent duplicates
        if (!document.getElementById('export-data-btn')) {
            // Create export button
            const exportBtn = document.createElement('button');
            exportBtn.id = 'export-data-btn';
            exportBtn.className = 'btn-primary';
            exportBtn.innerHTML = '<i class="fas fa-download"></i> Export All Data';
            exportBtn.style.marginLeft = '10px';
            exportBtn.onclick = exportAllData;
            
            // Create import button
            const importBtn = document.createElement('button');
            importBtn.id = 'import-data-btn';
            importBtn.className = 'btn-primary';
            importBtn.innerHTML = '<i class="fas fa-upload"></i> Import Data';
            importBtn.style.marginLeft = '10px';
            importBtn.onclick = function() {
                const fileInput = document.createElement('input');
                fileInput.type = 'file';
                fileInput.accept = '.json';
                fileInput.onchange = function(e) {
                    importDataFromFile(e.target.files[0]);
                };
                fileInput.click();
            };
            
            // Add buttons to dashboard - append to the notifications div for better layout
            const notificationsDiv = document.querySelector('.dashboard-notifications');
            if (notificationsDiv) {
                notificationsDiv.appendChild(exportBtn);
                notificationsDiv.appendChild(importBtn);
            } else {
                // Fallback to appending to dashboard header
                dashboardHeader.appendChild(exportBtn);
                dashboardHeader.appendChild(importBtn);
            }
        }
    }
}

// Call this function when dashboard is loaded

// Function to switch main media in the gallery with enhanced animations
function switchMainMedia(index, type, src, title) {
    // Implementation can be added here if needed
    console.log('Media switched:', { index, type, src, title });
}
