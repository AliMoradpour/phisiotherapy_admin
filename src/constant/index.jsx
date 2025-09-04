export const pageTitle = {
  "/doctors": "Doctors",
  "/patients": "Patients",
  "/devices": "Devices",
  "/subscription": "Subscription",
  "/about-us": "About Us",
};

export const sidebarTabs = [
  // Group 1: main navigation
  [
    {
      id: 1,
      name: "Overview",
      roles: ["admin", "doctor"],
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M5.33984 2.5H7.24023C8.2462 2.50004 8.93203 2.76425 9.36719 3.2002C9.80216 3.63614 10.0642 4.32242 10.0596 5.32812V7.23047C10.0595 8.23635 9.79593 8.92282 9.35938 9.35938C8.92282 9.79593 8.23635 10.0595 7.23047 10.0596H5.33008C4.32415 10.0596 3.63781 9.79584 3.20117 9.35938C2.76461 8.92282 2.50008 8.23635 2.5 7.23047V5.33008C2.5 4.32395 2.76465 3.63769 3.20215 3.20117C3.63982 2.76464 4.32841 2.50003 5.33984 2.5Z"
            fill="currentColor"
            stroke="currentColor"
          />
          <path
            opacity="0.4"
            d="M16.7701 2.5H18.6705C19.6763 2.50008 20.3628 2.76461 20.7994 3.20117C21.2358 3.63781 21.4996 4.32415 21.4996 5.33008V7.23047C21.4995 8.23635 21.2359 8.92282 20.7994 9.35938C20.3628 9.79593 19.6763 10.0595 18.6705 10.0596H16.7701C15.7642 10.0596 15.0778 9.79584 14.6412 9.35938C14.2046 8.92282 13.9401 8.23635 13.94 7.23047V5.33008C13.94 4.32394 14.2045 3.6378 14.6412 3.20117C15.0778 2.76455 15.7639 2.5 16.7701 2.5Z"
            fill="currentColor"
            stroke="currentColor"
          />
          <path
            d="M16.7701 13.9297H18.6705C19.6763 13.9298 20.3628 14.1943 20.7994 14.6309C21.2358 15.0675 21.4996 15.7538 21.4996 16.7598V18.6602C21.4995 19.666 21.2359 20.3525 20.7994 20.7891C20.3628 21.2256 19.6763 21.4892 18.6705 21.4893H16.7701C15.7642 21.4893 15.0778 21.2255 14.6412 20.7891C14.2046 20.3525 13.9401 19.666 13.94 18.6602V16.7598C13.94 15.7536 14.2045 15.0675 14.6412 14.6309C15.0778 14.1942 15.7639 13.9297 16.7701 13.9297Z"
            fill="currentColor"
            stroke="currentColor"
          />
          <path
            opacity="0.4"
            d="M7.24 13.4297H5.34C3.15 13.4297 2 14.5797 2 16.7597V18.6597C2 20.8497 3.15 21.9997 5.33 21.9997H7.23C9.41 21.9997 10.56 20.8497 10.56 18.6697V16.7697C10.57 14.5797 9.42 13.4297 7.24 13.4297Z"
            fill="currentColor"
          />
        </svg>
      ),
      url: "/",
    },
    {
      id: 2,
      name: "Patients",
      roles: ["doctor"],
      icon: (
        <svg width="24" viewBox="0 0 28 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M10.6256 10.87C10.5096 10.86 10.3704 10.86 10.2428 10.87C7.48201 10.79 5.28961 8.84 5.28961 6.44C5.28961 3.99 7.58641 2 10.44 2C13.282 2 15.5904 3.99 15.5904 6.44C15.5788 8.84 13.3864 10.79 10.6256 10.87Z"
            stroke="white"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            opacity="0.4"
            d="M19.0356 4C21.286 4 23.0956 5.57 23.0956 7.5C23.0956 9.39 21.3556 10.93 19.1864 11C19.0936 10.99 18.9892 10.99 18.8848 11"
            stroke="white"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M4.82562 14.56C2.01841 16.18 2.01841 18.82 4.82562 20.43C8.01562 22.27 13.2472 22.27 16.4372 20.43C19.2444 18.81 19.2444 16.17 16.4372 14.56C13.2588 12.73 8.02722 12.73 4.82562 14.56Z"
            stroke="white"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            opacity="0.4"
            d="M21.2744 20C22.1096 19.85 22.8984 19.56 23.548 19.13C25.3576 17.96 25.3576 16.03 23.548 14.86C22.91 14.44 22.1328 14.16 21.3092 14"
            stroke="#121212"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
      url: "/patients",
    },
    {
      id: 3,
      name: "Doctors",
      roles: ["admin"],
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M9.16 10.87C9.06 10.86 8.94 10.86 8.83 10.87C6.45 10.79 4.56 8.84 4.56 6.44C4.56 3.99 6.54 2 9 2C11.45 2 13.44 3.99 13.44 6.44C13.43 8.84 11.54 10.79 9.16 10.87Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            opacity="0.4"
            d="M16.41 4C18.35 4 19.91 5.57 19.91 7.5C19.91 9.39 18.41 10.93 16.54 11C16.46 10.99 16.37 10.99 16.28 11"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M4.16 14.56C1.74 16.18 1.74 18.82 4.16 20.43C6.91 22.27 11.42 22.27 14.17 20.43C16.59 18.81 16.59 16.17 14.17 14.56C11.43 12.73 6.92 12.73 4.16 14.56Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            opacity="0.4"
            d="M18.34 20C19.06 19.85 19.74 19.56 20.3 19.13C21.86 17.96 21.86 16.03 20.3 14.86C19.75 14.44 19.08 14.16 18.37 14"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
      url: "/doctors",
    },
    {
      id: 4,
      name: "Devices",
      roles: ["admin", "doctor"],
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M8.25 3V4.5M4.5 8.25H3M21 8.25H19.5M4.5 12H3M21 12H19.5M4.5 15.75H3M21 15.75H19.5M8.25 19.5V21M12 3V4.5M12 19.5V21M15.75 3V4.5M15.75 19.5V21M6.75 19.5H17.25C17.8467 19.5 18.419 19.2629 18.841 18.841C19.2629 18.419 19.5 17.8467 19.5 17.25V6.75C19.5 6.15326 19.2629 5.58097 18.841 5.15901C18.419 4.73705 17.8467 4.5 17.25 4.5H6.75C6.15326 4.5 5.58097 4.73705 5.15901 5.15901C4.73705 5.58097 4.5 6.15326 4.5 6.75V17.25C4.5 17.8467 4.73705 18.419 5.15901 18.841C5.58097 19.2629 6.15326 19.5 6.75 19.5ZM7.5 7.5H16.5V16.5H7.5V7.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
      url: "/devices",
    },
    {
      id: 5,
      name: "Subscription",
      roles: ["admin"],
      icon: (
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            opacity="0.4"
            d="M24.0375 9.8069V17.6065C24.0375 18.8836 23.3533 20.0696 22.2472 20.7196L15.4738 24.6308C14.3677 25.2693 12.9994 25.2693 11.8819 24.6308L5.10853 20.7196C4.00245 20.081 3.31827 18.895 3.31827 17.6065V9.8069C3.31827 8.52977 4.00245 7.34382 5.10853 6.69385L11.8819 2.78264C12.988 2.14407 14.3563 2.14407 15.4738 2.78264L22.2472 6.69385C23.3533 7.34382 24.0375 8.51837 24.0375 9.8069Z"
            fill="white"
          />
          <path
            d="M13.6836 13.7073C15.1509 13.7073 16.3405 12.5178 16.3405 11.0504C16.3405 9.58304 15.1509 8.39355 13.6836 8.39355C12.2162 8.39355 11.0267 9.58304 11.0267 11.0504C11.0267 12.5178 12.2162 13.7073 13.6836 13.7073Z"
            fill="white"
          />
          <path
            d="M16.7396 19.021C17.6632 19.021 18.1991 17.9948 17.686 17.2308C16.9106 16.0791 15.4054 15.3037 13.6836 15.3037C11.9617 15.3037 10.4565 16.0791 9.68112 17.2308C9.16799 17.9948 9.70393 19.021 10.6276 19.021H16.7396Z"
            fill="white"
          />
        </svg>
      ),
      url: "/subscription",
    },
  ],
  // Group 2: About Us
  [
    {
      id: 6,
      name: "About us",
      roles: ["admin", "doctor"],
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M2.25 12C2.25 6.615 6.615 2.25 12 2.25C17.385 2.25 21.75 6.615 21.75 12C21.75 17.385 17.385 21.75 12 21.75C6.615 21.75 2.25 17.385 2.25 12ZM10.956 10.558C12.102 9.985 13.393 11.021 13.082 12.264L12.373 15.1L12.415 15.08C12.5912 15.0025 12.7905 14.9958 12.9715 15.0612C13.1526 15.1265 13.3016 15.259 13.3877 15.4312C13.4737 15.6033 13.4903 15.802 13.434 15.9861C13.3777 16.1702 13.2527 16.3255 13.085 16.42L13.045 16.442C11.898 17.015 10.607 15.979 10.918 14.736L11.628 11.9L11.586 11.92C11.4975 11.9692 11.4 11.9999 11.2994 12.0104C11.1987 12.0209 11.097 12.0109 11.0003 11.981C10.9036 11.9511 10.8139 11.902 10.7367 11.8366C10.6595 11.7711 10.5964 11.6907 10.551 11.6002C10.5057 11.5098 10.4792 11.411 10.4731 11.31C10.4669 11.209 10.4813 11.1078 10.5153 11.0124C10.5493 10.9171 10.6022 10.8297 10.6709 10.7553C10.7396 10.681 10.8226 10.6214 10.915 10.58L10.956 10.558ZM12 9C12.1989 9 12.3897 8.92098 12.5303 8.78033C12.671 8.63968 12.75 8.44891 12.75 8.25C12.75 8.05109 12.671 7.86032 12.5303 7.71967C12.3897 7.57902 12.1989 7.5 12 7.5C11.8011 7.5 11.6103 7.57902 11.4697 7.71967C11.329 7.86032 11.25 8.05109 11.25 8.25C11.25 8.44891 11.329 8.63968 11.4697 8.78033C11.6103 8.92098 11.8011 9 12 9Z"
            fill="currentColor"
          />
        </svg>
      ),
      url: "/about-us",
    },
    {
      id: 7,
      name: "Setting",
      roles: ["doctor"],
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            opacity="0.34"
            d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z"
            stroke="white"
            strokeWidth="1.5"
            strokeMiterlimit="10"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M2 12.8801V11.1201C2 10.0801 2.85 9.22006 3.9 9.22006C5.71 9.22006 6.45 7.94006 5.54 6.37006C5.02 5.47006 5.33 4.30006 6.24 3.78006L7.97 2.79006C8.76 2.32006 9.78 2.60006 10.25 3.39006L10.36 3.58006C11.26 5.15006 12.74 5.15006 13.65 3.58006L13.76 3.39006C14.23 2.60006 15.25 2.32006 16.04 2.79006L17.77 3.78006C18.68 4.30006 18.99 5.47006 18.47 6.37006C17.56 7.94006 18.3 9.22006 20.11 9.22006C21.15 9.22006 22.01 10.0701 22.01 11.1201V12.8801C22.01 13.9201 21.16 14.7801 20.11 14.7801C18.3 14.7801 17.56 16.0601 18.47 17.6301C18.99 18.5401 18.68 19.7001 17.77 20.2201L16.04 21.2101C15.25 21.6801 14.23 21.4001 13.76 20.6101L13.65 20.4201C12.75 18.8501 11.27 18.8501 10.36 20.4201L10.25 20.6101C9.78 21.4001 8.76 21.6801 7.97 21.2101L6.24 20.2201C5.33 19.7001 5.02 18.5301 5.54 17.6301C6.45 16.0601 5.71 14.7801 3.9 14.7801C2.85 14.7801 2 13.9201 2 12.8801Z"
            stroke="white"
            strokeWidth="1.5"
            strokeMiterlimit="10"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
      url: "/setting",
    },
  ],
  // Group 3: Logout
  [
    {
      id: 8,
      name: "logout",
      roles: ["admin", "doctor"],
      icon: (
        <svg width="29" height="24" viewBox="0 0 29 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M19.7014 3.75C20.1764 3.75 20.632 3.90804 20.9679 4.18934C21.3037 4.47064 21.4924 4.85218 21.4924 5.25V18.75C21.4924 19.1478 21.3037 19.5294 20.9679 19.8107C20.632 20.092 20.1764 20.25 19.7014 20.25H12.5373C12.0623 20.25 11.6067 20.092 11.2708 19.8107C10.9349 19.5294 10.7462 19.1478 10.7462 18.75V15C10.7462 14.8011 10.6519 14.6103 10.484 14.4697C10.316 14.329 10.0882 14.25 9.85073 14.25C9.61322 14.25 9.38545 14.329 9.2175 14.4697C9.04956 14.6103 8.95521 14.8011 8.95521 15V18.75C8.95521 19.5456 9.33261 20.3087 10.0044 20.8713C10.6761 21.4339 11.5873 21.75 12.5373 21.75H19.7014C20.6514 21.75 21.5625 21.4339 22.2343 20.8713C22.9061 20.3087 23.2835 19.5456 23.2835 18.75V5.25C23.2835 4.45435 22.9061 3.69129 22.2343 3.12868C21.5625 2.56607 20.6514 2.25 19.7014 2.25H12.5373C11.5873 2.25 10.6761 2.56607 10.0044 3.12868C9.33261 3.69129 8.95521 4.45435 8.95521 5.25V9C8.95521 9.19891 9.04956 9.38968 9.2175 9.53033C9.38545 9.67098 9.61322 9.75 9.85073 9.75C10.0882 9.75 10.316 9.67098 10.484 9.53033C10.6519 9.38968 10.7462 9.19891 10.7462 9V5.25C10.7462 4.85218 10.9349 4.47064 11.2708 4.18934C11.6067 3.90804 12.0623 3.75 12.5373 3.75H19.7014ZM6.9015 8.47C6.73359 8.32955 6.50598 8.25066 6.26866 8.25066C6.03135 8.25066 5.80374 8.32955 5.63583 8.47L2.05377 11.47C1.88607 11.6106 1.79187 11.8012 1.79187 12C1.79187 12.1988 1.88607 12.3894 2.05377 12.53L5.63583 15.53C5.80559 15.6625 6.03012 15.7346 6.26212 15.7312C6.49412 15.7277 6.71548 15.649 6.87955 15.5116C7.04363 15.3742 7.13761 15.1888 7.1417 14.9945C7.1458 14.8002 7.05968 14.6122 6.9015 14.47L4.84778 12.75H17.9104C18.1479 12.75 18.3757 12.671 18.5436 12.5303C18.7115 12.3897 18.8059 12.1989 18.8059 12C18.8059 11.8011 18.7115 11.6103 18.5436 11.4697C18.3757 11.329 18.1479 11.25 17.9104 11.25H4.84778L6.9015 9.53C7.0692 9.38937 7.16339 9.19875 7.16339 9C7.16339 8.80125 7.0692 8.61063 6.9015 8.47Z"
            fill="currentColor"
          />
        </svg>
      ),
    },
  ],
];

export const subscriptionPlan = [
  {
    id: 1,
    title: "Basic",
    price: 0,
    off: 2.5,
    options: [
      <div className="text-white">
        <p className="text-sm">30 hours</p>
        <p className="font-light text-xs opacity-50">perfect to get started</p>
      </div>,
      <div className="text-white">
        <p className="text-sm">
          Treat up to <span className="font-bold">40</span> Patients
        </p>
      </div>,
      <div className="text-white">
        <p className="text-xs">Standard Support For Essential needs</p>
      </div>,
    ],
    inUse: true,
  },
  {
    id: 2,
    title: "Plus",
    price: 9.99,
    off: 5,
    options: [
      <div className="text-white">
        <p className="text-sm">50 hours</p>
        <p className="font-light text-xs opacity-50">more time, more patients</p>
      </div>,
      <div className="text-white">
        <p className="text-sm">
          Treat up to <span className="font-bold">100</span> Patients
        </p>
      </div>,
      <div className="text-white">
        <p className="text-sm">Priority Support For Faster Help</p>
      </div>,
    ],
    popular: true,
  },
  {
    id: 3,
    title: "Premium",
    price: 29.99,
    off: 7,
    options: [
      <div className="text-white">
        <p className="text-sm">100 hours</p>
        <p className="font-light text-xs opacity-50">maximum value</p>
      </div>,
      <div className="text-white">
        <p className="text-sm">
          Treat up to <span className="font-bold">200</span> Patients
        </p>
      </div>,
      <div className="text-white">
        <p className="text-sm">Exclusive Support For VIP Care</p>
      </div>,
    ],
  },
];

export const doctors = [
  {
    id: 1,
    name: "Will Smith",
    location: "Tehran, Iran",
    phone: "+98 912 345 6781",
    officePhone: "+98 21 1234 5678",
    email: "will.smith@example.com",
  },
  {
    id: 2,
    name: "John Doe",
    location: "Mashhad, Iran",
    phone: "+98 912 345 6782",
    officePhone: "+98 51 1234 5678",
    email: "john.doe@example.com",
  },
  {
    id: 3,
    name: "Jane Smith",
    location: "Isfahan, Iran",
    phone: "+98 912 345 6783",
    officePhone: "+98 31 1234 5678",
    email: "jane.smith@example.com",
  },
  {
    id: 4,
    name: "Mike Johnson",
    location: "Shiraz, Iran",
    phone: "+98 912 345 6784",
    officePhone: "+98 71 1234 5678",
    email: "mike.johnson@example.com",
  },
  {
    id: 5,
    name: "Sarah Wilson",
    location: "Tabriz, Iran",
    phone: "+98 912 345 6785",
    officePhone: "+98 41 1234 5678",
    email: "sarah.wilson@example.com",
  },
  {
    id: 6,
    name: "David Brown",
    location: "Karaj, Iran",
    phone: "+98 912 345 6786",
    officePhone: "+98 26 1234 5678",
    email: "david.brown@example.com",
  },
  {
    id: 7,
    name: "Lisa Davis",
    location: "Ahvaz, Iran",
    phone: "+98 912 345 6787",
    officePhone: "+98 61 1234 5678",
    email: "lisa.davis@example.com",
  },
  {
    id: 8,
    name: "Tom Wilson",
    location: "Qom, Iran",
    phone: "+98 912 345 6788",
    officePhone: "+98 25 1234 5678",
    email: "tom.wilson@example.com",
  },
  {
    id: 9,
    name: "Emily Clark",
    location: "Kermanshah, Iran",
    phone: "+98 912 345 6789",
    officePhone: "+98 83 1234 5678",
    email: "emily.clark@example.com",
  },
  {
    id: 10,
    name: "Robert Taylor",
    location: "Rasht, Iran",
    phone: "+98 912 345 6790",
    officePhone: "+98 13 1234 5678",
    email: "robert.taylor@example.com",
  },
  {
    id: 11,
    name: "Emilia Markson",
    location: "Yazd, Iran",
    phone: "+98 912 345 6791",
    officePhone: "+98 35 1234 5678",
    email: "emilia.markson@example.com",
  },
];

export const patients = [
  {
    id: 1,
    name: "Ali Reza",
    pain: "Knee Joint Pain",
    lastAppoinment: "10:30",
    isCanceled: true,
    location: "Tehran, Iran",
    age: 48,
    imgSrc: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?fm=jpg&q=60&w=1000",
  },
  {
    id: 2,
    name: "Sara Hosseini",
    pain: "Lower Back Pain",
    lastAppoinment: "14:00",
    isCanceled: false,
    location: "Shiraz, Iran",
    age: 35,
    imgSrc: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?fm=jpg&q=60&w=1000",
  },
  {
    id: 3,
    name: "Mehdi Karimi",
    pain: "Shoulder Pain",
    lastAppoinment: "09:15",
    isCanceled: false,
    location: "Isfahan, Iran",
    age: 42,
    imgSrc: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?fm=jpg&q=60&w=1000",
  },
  {
    id: 4,
    name: "Narges Ahmadi",
    pain: "Migraine",
    lastAppoinment: "11:45",
    isCanceled: true,
    location: "Tabriz, Iran",
    age: 29,
    imgSrc: "https://images.unsplash.com/photo-1520813792240-56fc4a3765a7?fm=jpg&q=60&w=1000",
  },
  {
    id: 5,
    name: "Hossein Shams",
    pain: "Neck Stiffness",
    lastAppoinment: "16:20",
    isCanceled: false,
    location: "Mashhad, Iran",
    age: 51,
    imgSrc: "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?fm=jpg&q=60&w=1000",
  },
  {
    id: 6,
    name: "Fatemeh Mohammadi",
    pain: "Ankle Sprain",
    lastAppoinment: "13:10",
    isCanceled: false,
    location: "Qom, Iran",
    age: 22,
    imgSrc: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?fm=jpg&q=60&w=1000",
  },
  {
    id: 7,
    name: "Reza Jafari",
    pain: "Elbow Pain",
    lastAppoinment: "15:45",
    isCanceled: true,
    location: "Kerman, Iran",
    age: 38,
    imgSrc: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?fm=jpg&q=60&w=1000",
  },
  {
    id: 8,
    name: "Maryam Ghasemi",
    pain: "Chronic Fatigue",
    lastAppoinment: "08:50",
    isCanceled: false,
    location: "Rasht, Iran",
    age: 33,
    imgSrc: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?fm=jpg&q=60&w=1000",
  },
  {
    id: 9,
    name: "Omid Rahmani",
    pain: "Hip Joint Pain",
    lastAppoinment: "12:25",
    isCanceled: false,
    location: "Ahvaz, Iran",
    age: 47,
    imgSrc: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?fm=jpg&q=60&w=1000",
  },
  {
    id: 10,
    name: "Zahra Tavakoli",
    pain: "Wrist Pain",
    lastAppoinment: "17:30",
    isCanceled: true,
    location: "Yazd, Iran",
    age: 27,
    imgSrc: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?fm=jpg&q=60&w=1000",
  },
];

// Filters
export const specialtyOptions = [
  "Cardiology",
  "Dermatology",
  "Neurology",
  "Pediatrics",
  "Orthopedics",
  "Gynecology",
  "Psychiatry",
  "Radiology",
];

export const experienceOptions = ["0-2 years", "3-5 years", "6-10 years", "11-15 years", "16+ years"];

export const availabilityOptions = [
  "Available now",
  "Available today",
  "Available this week",
  "On vacation",
  "Emergency only",
];

export const initialDevices = [
  {
    deviceID: "0x12483ad49",
    name: "Device name number1",
    doctorUsing: 5,
    usage: 25,
    isToggled: true,
  },
  {
    deviceID: "0x98765def2",
    name: "Ultrasound Machine Pro",
    doctorUsing: 3,
    usage: 78,
    isToggled: false,
  },
  {
    deviceID: "0x45abc1234",
    name: "X-Ray Digital Scanner",
    doctorUsing: 8,
    usage: 92,
    isToggled: true,
  },
  {
    deviceID: "0x67890cdef",
    name: "MRI Scanner Advanced",
    doctorUsing: 2,
    usage: 45,
    isToggled: false,
  },
  {
    deviceID: "0x13579bdf8",
    name: "CT Scan Machine",
    doctorUsing: 6,
    usage: 67,
    isToggled: true,
  },
  {
    deviceID: "0x24681ace9",
    name: "Defibrillator Unit",
    doctorUsing: 4,
    usage: 33,
    isToggled: false,
  },
  {
    deviceID: "0x87654bcd1",
    name: "Electrocardiogram Machine",
    doctorUsing: 7,
    usage: 55,
    isToggled: true,
  },
  {
    deviceID: "0x34567efg2",
    name: "Blood Pressure Monitor",
    doctorUsing: 12,
    usage: 88,
    isToggled: false,
  },
  {
    deviceID: "0x56789hij3",
    name: "Ventilator System",
    doctorUsing: 3,
    usage: 95,
    isToggled: true,
  },
  {
    deviceID: "0x78901klm4",
    name: "Digital Thermometer",
    doctorUsing: 15,
    usage: 42,
    isToggled: false,
  },
  {
    deviceID: "0x90123nop5",
    name: "Pulse Oximeter",
    doctorUsing: 9,
    usage: 73,
    isToggled: true,
  },
  {
    deviceID: "0x23456qrs6",
    name: "Infusion Pump",
    doctorUsing: 5,
    usage: 61,
    isToggled: false,
  },
  {
    deviceID: "0x45678tuv7",
    name: "Anesthesia Machine",
    doctorUsing: 4,
    usage: 84,
    isToggled: true,
  },
  {
    deviceID: "0x67890wxy8",
    name: "Endoscopy System",
    doctorUsing: 6,
    usage: 39,
    isToggled: false,
  },
  {
    deviceID: "0x89012zab9",
    name: "Surgical Laser",
    doctorUsing: 2,
    usage: 76,
    isToggled: true,
  },
  {
    deviceID: "0x01234cde0",
    name: "Patient Monitor",
    doctorUsing: 11,
    usage: 58,
    isToggled: false,
  },
  {
    deviceID: "0x12345fgh1",
    name: "Dialysis Machine",
    doctorUsing: 3,
    usage: 91,
    isToggled: true,
  },
  {
    deviceID: "0x23456ijk2",
    name: "Mammography Unit",
    doctorUsing: 4,
    usage: 47,
    isToggled: false,
  },
  {
    deviceID: "0x34567lmn3",
    name: "Bone Densitometer",
    doctorUsing: 2,
    usage: 29,
    isToggled: true,
  },
  {
    deviceID: "0x45678opq4",
    name: "Fluoroscopy Machine",
    doctorUsing: 5,
    usage: 82,
    isToggled: false,
  },
];
