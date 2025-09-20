// src/Artisans-panel/pages/ArtisanReturnRequests.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    getFirestore, 
    collection, 
    getDocs, 
    query, 
    where, 
    orderBy,
    updateDoc,
    doc,
    Timestamp,
    addDoc
} from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { app } from '../../config/firebase';

// Icons
import {
    MdAssignmentReturn,
    MdSearch,
    MdCheckCircle,
    MdCancel,
    MdPending,
    MdVisibility,
    MdEdit,
    MdRefresh,
    MdHome,
    MdChevronRight,
    MdPhone,
    MdEmail,
    MdAccountBalance,
    MdAccountBalanceWallet,
    MdInfo,
    MdError,
    MdClose
} from 'react-icons/md';

// Constants
const STATUS_CONFIG = {
    pending: { label: 'Pending', color: 'yellow', icon: MdPending, bg: 'bg-yellow-50', text: 'text-yellow-800', border: 'border-yellow-200' },
    approved: { label: 'Approved', color: 'green', icon: MdCheckCircle, bg: 'bg-green-50', text: 'text-green-800', border: 'border-green-200' },
    rejected: { label: 'Rejected', color: 'red', icon: MdCancel, bg: 'bg-red-50', text: 'text-red-800', border: 'border-red-200' },
    processing: { label: 'Processing', color: 'blue', icon: MdRefresh, bg: 'bg-blue-50', text: 'text-blue-800', border: 'border-blue-200' },
    completed: { label: 'Completed', color: 'green', icon: MdCheckCircle, bg: 'bg-green-50', text: 'text-green-800', border: 'border-green-200' }
};

const ArtisanReturnRequests = ({ isDarkMode }) => {
    const navigate = useNavigate();
    const firestore = getFirestore(app);
    const auth = getAuth(app);

    // States
    const [returnRequests, setReturnRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentArtisan, setCurrentArtisan] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [sortBy, setSortBy] = useState('newest');
    const [selectedRequests, setSelectedRequests] = useState([]);
    const [showDetails, setShowDetails] = useState(null);
    const [updating, setUpdating] = useState(false);

    // Computed values using useMemo for optimization
    const filteredRequests = useMemo(() => {
        let filtered = returnRequests;

        // Filter by status
        if (filterStatus !== 'all') {
            filtered = filtered.filter(request => 
                request.status?.toLowerCase() === filterStatus
            );
        }

        // Search filter
        if (searchTerm) {
            const searchLower = searchTerm.toLowerCase();
            filtered = filtered.filter(request => 
                request.orderNumber?.toLowerCase().includes(searchLower) ||
                request.customerName?.toLowerCase().includes(searchLower) ||
                request.customerEmail?.toLowerCase().includes(searchLower) ||
                request.returnId?.toLowerCase().includes(searchLower) ||
                request.reason?.toLowerCase().includes(searchLower)
            );
        }

        // Sort
        switch (sortBy) {
            case 'newest':
                return filtered.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
            case 'oldest':
                return filtered.sort((a, b) => (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0));
            case 'amount_high':
                return filtered.sort((a, b) => (b.artisanRefundAmount || 0) - (a.artisanRefundAmount || 0));
            case 'amount_low':
                return filtered.sort((a, b) => (a.artisanRefundAmount || 0) - (b.artisanRefundAmount || 0));
            default:
                return filtered;
        }
    }, [returnRequests, filterStatus, searchTerm, sortBy]);

    const stats = useMemo(() => {
        const initialStats = {
            total: returnRequests.length,
            pending: 0, approved: 0, rejected: 0, processing: 0, completed: 0,
            totalRefundAmount: 0
        };

        return returnRequests.reduce((acc, request) => {
            const status = request.status?.toLowerCase();
            if (acc.hasOwnProperty(status)) {
                acc[status]++;
            }
            acc.totalRefundAmount += request.artisanRefundAmount || 0;
            return acc;
        }, initialStats);
    }, [returnRequests]);

    // Fetch current artisan data
    const fetchCurrentArtisan = async () => {
        try {
            const user = auth.currentUser;
            if (!user) return null;

            const artisansSnapshot = await getDocs(
                query(collection(firestore, 'artisans'), where('email', '==', user.email))
            );

            if (!artisansSnapshot.empty) {
                const artisanDoc = artisansSnapshot.docs[0];
                return { id: artisanDoc.id, ...artisanDoc.data() };
            }
            return null;
        } catch (error) {
            console.error('Error fetching artisan:', error);
            return null;
        }
    };

    // Fetch return requests for current artisan
    const fetchReturnRequests = async () => {
        try {
            setLoading(true);
            const artisan = await fetchCurrentArtisan();
            
            if (!artisan) {
                setLoading(false);
                return;
            }

            setCurrentArtisan(artisan);

            const returnRequestsSnapshot = await getDocs(collection(firestore, 'returnRequests'));
            const artisanReturnRequests = returnRequestsSnapshot.docs
                .map(doc => ({ id: doc.id, ...doc.data() }))
                .filter(request => 
                    request.items?.some(item => 
                        item.artisanId === artisan.artisanId || item.seller === artisan.displayName
                    )
                )
                .map(request => ({
                    ...request,
                    artisanItems: request.items.filter(item => 
                        item.artisanId === artisan.artisanId || item.seller === artisan.displayName
                    ),
                    artisanRefundAmount: request.items
                        .filter(item => item.artisanId === artisan.artisanId || item.seller === artisan.displayName)
                        .reduce((sum, item) => sum + (item.price * item.quantity), 0)
                }))
                .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));

            setReturnRequests(artisanReturnRequests);
        } catch (error) {
            console.error('Error fetching return requests:', error);
        } finally {
            setLoading(false);
        }
    };

    // Update return request status
    const updateReturnStatus = async (requestId, newStatus, adminNotes = '') => {
        if (updating) return;
        
        try {
            setUpdating(true);

            await updateDoc(doc(firestore, 'returnRequests', requestId), {
                status: newStatus,
                processedBy: currentArtisan?.displayName || currentArtisan?.name,
                processedDate: Timestamp.now(),
                adminNotes,
                updatedAt: Timestamp.now()
            });

            // Send notification to customer
            const request = returnRequests.find(r => r.id === requestId);
            if (request?.customerEmail) {
                await addDoc(collection(firestore, 'notifications'), {
                    type: 'return_status_update',
                    title: `Return Request ${newStatus.charAt(0).toUpperCase() + newStatus.slice(1)}`,
                    message: `Your return request ${request.returnId} has been ${newStatus}. ${adminNotes ? `Note: ${adminNotes}` : ''}`,
                    userId: request.customerEmail,
                    userUid: request.customerId,
                    orderId: request.orderId,
                    returnId: request.returnId,
                    status: newStatus,
                    isRead: false,
                    createdAt: Timestamp.now()
                });
            }

            await fetchReturnRequests();
            alert(`Status updated to ${newStatus}`);
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Failed to update status');
        } finally {
            setUpdating(false);
        }
    };

    // Bulk status update
    const handleBulkStatusUpdate = async (newStatus) => {
        if (selectedRequests.length === 0 || !(`Update ${selectedRequests.length} requests to ${newStatus}?`)) {
            return;
        }

        try {
            setUpdating(true);
            await Promise.all(
                selectedRequests.map(requestId => 
                    updateDoc(doc(firestore, 'returnRequests', requestId), {
                        status: newStatus,
                        processedBy: currentArtisan?.displayName || currentArtisan?.name,
                        processedDate: Timestamp.now(),
                        updatedAt: Timestamp.now()
                    })
                )
            );

            setSelectedRequests([]);
            await fetchReturnRequests();
            alert(`${selectedRequests.length} requests updated successfully`);
        } catch (error) {
            console.error('Error in bulk update:', error);
            alert('Failed to update requests');
        } finally {
            setUpdating(false);
        }
    };

    // Utility functions
    const formatDate = (timestamp) => {
        if (!timestamp) return 'Unknown';
        const date = new Date(timestamp.seconds ? timestamp.seconds * 1000 : timestamp);
        return date.toLocaleDateString('en-IN', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusConfig = (status) => STATUS_CONFIG[status?.toLowerCase()] || STATUS_CONFIG.pending;

    useEffect(() => {
        fetchReturnRequests();
    }, []);

    // Loading state
    if (loading && !currentArtisan) {
        return (
            <div className={`${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} min-h-screen flex items-center justify-center`}>
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-600 mx-auto mb-4"></div>
                    <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
                        Loading Return Requests
                    </h3>
                    <p className="text-gray-500">Please wait...</p>
                </div>
            </div>
        );
    }

    // No artisan state
    if (!currentArtisan) {
        return (
            <div className={`${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} min-h-screen flex items-center justify-center`}>
                <div className="text-center">
                    <MdError className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
                        Artisan Profile Not Found
                    </h3>
                    <p className="text-gray-500">Please complete your artisan profile setup.</p>
                </div>
            </div>
        );
    }

    return (
        <div className={`${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} min-h-screen`}>
            {/* Header */}
            <div className={`${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} shadow-sm border-b`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    {/* Breadcrumb */}
                    <nav className="flex items-center space-x-2 text-sm mb-4">
                        <button 
                            onClick={() => navigate('/artisan')}
                            className="text-purple-600 hover:text-purple-800 flex items-center transition-colors"
                        >
                            <MdHome className="w-4 h-4 mr-1" />
                            Dashboard
                        </button>
                        <MdChevronRight className="w-4 h-4 text-gray-400" />
                        <span className={`${isDarkMode ? 'text-white' : 'text-gray-900'} font-medium flex items-center`}>
                            <MdAssignmentReturn className="w-4 h-4 mr-1" />
                            Return Requests
                        </span>
                    </nav>

                    {/* Page Header */}
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between">
                        <div>
                            <h1 className={`text-2xl md:text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                Return Requests Management
                            </h1>
                            <p className="text-gray-500 mt-1 text-sm md:text-base">
                                Manage return requests for your products
                            </p>
                            <div className="mt-2 text-xs md:text-sm">
                                <span className="text-purple-600 font-medium">
                                    {currentArtisan?.displayName || currentArtisan?.name}
                                </span>
                                <span className="text-gray-400 ml-2">
                                    ID: {currentArtisan?.artisanId}
                                </span>
                            </div>
                        </div>
                        
                        <button
                            onClick={fetchReturnRequests}
                            disabled={loading}
                            className="mt-4 lg:mt-0 flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
                        >
                            <MdRefresh className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                            <span>Refresh</span>
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
                {/* Stats Cards */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4 mb-6 md:mb-8">
                    {Object.entries(stats).slice(0, -1).map(([key, value]) => (
                        <div key={key} className={`${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-lg md:rounded-xl p-3 md:p-4 shadow-lg border`}>
                            <div className={`w-8 h-8 md:w-10 md:h-10 ${STATUS_CONFIG[key]?.color === 'yellow' ? 'bg-yellow-500' : `bg-${STATUS_CONFIG[key]?.color || 'blue'}-600`} rounded-lg flex items-center justify-center mb-2 md:mb-3`}>
                                <MdAssignmentReturn className="w-4 h-4 md:w-5 md:h-5 text-white" />
                            </div>
                            <p className={`text-xl md:text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                {value}
                            </p>
                            <p className="text-xs md:text-sm text-gray-500 capitalize">{key}</p>
                        </div>
                    ))}
                </div>

                {/* Revenue Card */}
                <div className={`${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-lg md:rounded-xl p-4 md:p-6 shadow-lg mb-6 md:mb-8 border`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                        <div className="mb-2 sm:mb-0">
                            <h3 className={`text-base md:text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                Total Refund Amount
                            </h3>
                            <p className="text-gray-500 text-sm">Amount involved in all return requests</p>
                        </div>
                        <p className={`text-2xl md:text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            ₹{stats.totalRefundAmount.toLocaleString('en-IN')}
                        </p>
                    </div>
                </div>

                {/* Filters and Controls */}
                <div className={`${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-lg md:rounded-xl shadow-lg border mb-6 md:mb-8`}>
                    <div className="p-4 md:p-6">
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 gap-4">
                            {/* Search */}
                            <div className="relative flex-1 max-w-md">
                                <MdSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search requests..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 ${
                                        isDarkMode 
                                            ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                                            : 'bg-white border-gray-300 placeholder-gray-500'
                                    }`}
                                />
                            </div>

                            {/* Filters */}
                            <div className="flex flex-col sm:flex-row gap-3">
                                <select 
                                    value={filterStatus}
                                    onChange={(e) => setFilterStatus(e.target.value)}
                                    className={`px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 ${
                                        isDarkMode 
                                            ? 'bg-gray-700 border-gray-600 text-white' 
                                            : 'bg-white border-gray-300 text-gray-900'
                                    }`}
                                >
                                    <option value="all">All Status</option>
                                    {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                                        <option key={key} value={key}>{config.label}</option>
                                    ))}
                                </select>

                                <select 
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className={`px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 ${
                                        isDarkMode 
                                            ? 'bg-gray-700 border-gray-600 text-white' 
                                            : 'bg-white border-gray-300 text-gray-900'
                                    }`}
                                >
                                    <option value="newest">Newest First</option>
                                    <option value="oldest">Oldest First</option>
                                    <option value="amount_high">Amount: High to Low</option>
                                    <option value="amount_low">Amount: Low to High</option>
                                </select>
                            </div>
                        </div>

                        {/* Bulk Actions */}
                        {selectedRequests.length > 0 && (
                            <div className="mt-4 pt-4 border-t border-gray-200">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between space-y-2 sm:space-y-0">
                                    <span className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'} text-sm`}>
                                        {selectedRequests.length} request(s) selected
                                    </span>
                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            onClick={() => handleBulkStatusUpdate('approved')}
                                            className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded font-medium transition-colors text-sm"
                                        >
                                            Approve Selected
                                        </button>
                                        <button
                                            onClick={() => handleBulkStatusUpdate('rejected')}
                                            className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded font-medium transition-colors text-sm"
                                        >
                                            Reject Selected
                                        </button>
                                        <button
                                            onClick={() => setSelectedRequests([])}
                                            className="px-3 py-1.5 bg-gray-600 hover:bg-gray-700 text-white rounded font-medium transition-colors text-sm"
                                        >
                                            Clear
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Return Requests Table */}
                <div className={`${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-lg md:rounded-xl shadow-lg overflow-hidden border`}>
                    <div className="p-4 md:p-6 border-b border-gray-200">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between space-y-2 sm:space-y-0">
                            <h2 className={`text-lg md:text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                Return Requests ({filteredRequests.length})
                            </h2>
                            {filteredRequests.length > 0 && (
                                <label className="flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={selectedRequests.length === filteredRequests.length}
                                        onChange={(e) => {
                                            setSelectedRequests(e.target.checked ? filteredRequests.map(r => r.id) : []);
                                        }}
                                        className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                                    />
                                    <span className="ml-2 text-sm text-gray-600">Select All</span>
                                </label>
                            )}
                        </div>
                    </div>
                    
                    {filteredRequests.length === 0 ? (
                        <div className="p-8 md:p-12 text-center">
                            <MdAssignmentReturn className="w-12 h-12 md:w-16 md:h-16 text-gray-400 mx-auto mb-4" />
                            <h3 className={`text-base md:text-lg font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
                                No Return Requests Found
                            </h3>
                            <p className="text-gray-500 text-sm md:text-base">
                                {searchTerm || filterStatus !== 'all' 
                                    ? 'Try adjusting your search or filters.' 
                                    : 'No customers have requested returns for your products yet.'
                                }
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            {/* Mobile Card View */}
                            <div className="block md:hidden">
                                {filteredRequests.map((request) => {
                                    const statusConfig = getStatusConfig(request.status);
                                    const StatusIcon = statusConfig.icon;
                                    const isSelected = selectedRequests.includes(request.id);
                                    
                                    return (
                                        <div key={request.id} className={`p-4 border-b border-gray-200 ${isSelected ? 'bg-purple-50' : ''}`}>
                                            <div className="flex items-start justify-between mb-3">
                                                <input
                                                    type="checkbox"
                                                    checked={isSelected}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            setSelectedRequests(prev => [...prev, request.id]);
                                                        } else {
                                                            setSelectedRequests(prev => prev.filter(id => id !== request.id));
                                                        }
                                                    }}
                                                    className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500 mt-1"
                                                />
                                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${statusConfig.bg} ${statusConfig.text} border ${statusConfig.border}`}>
                                                    <StatusIcon className="w-3 h-3 mr-1" />
                                                    {request.status || 'Unknown'}
                                                </span>
                                            </div>
                                            
                                            <div className="space-y-2">
                                                <div>
                                                    <p className={`font-medium text-sm ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                                        {request.returnId}
                                                    </p>
                                                    <p className="text-xs text-gray-500">Order: {request.orderNumber}</p>
                                                </div>
                                                
                                                <div>
                                                    <p className={`font-medium text-sm ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                                        {request.customerName}
                                                    </p>
                                                    <p className="text-xs text-gray-500">{request.customerEmail}</p>
                                                </div>
                                                
                                                <div className="flex justify-between items-center">
                                                    <span className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                                        ₹{request.artisanRefundAmount?.toLocaleString('en-IN') || '0'}
                                                    </span>
                                                    <span className="text-xs text-gray-500">
                                                        {formatDate(request.createdAt)}
                                                    </span>
                                                </div>
                                                
                                                <div className="flex space-x-2 pt-2">
                                                    <button 
                                                        onClick={() => setShowDetails(request)}
                                                        className="flex-1 p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors text-sm font-medium"
                                                    >
                                                        View Details
                                                    </button>
                                                    <div className="relative group">
                                                        <button className="p-2 text-purple-600 hover:bg-purple-100 rounded-lg transition-colors">
                                                            <MdEdit className="w-4 h-4" />
                                                        </button>
                                                        <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-lg shadow-xl border border-gray-200 py-1 z-10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                                                            {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                                                                <button
                                                                    key={key}
                                                                    onClick={() => updateReturnStatus(request.id, key)}
                                                                    className="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-100 transition-colors flex items-center space-x-2"
                                                                    disabled={updating}
                                                                >
                                                                    <config.icon className="w-3 h-3" />
                                                                    <span>{config.label}</span>
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Desktop Table View */}
                            <table className="hidden md:table w-full">
                                <thead className={`${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            <input 
                                                type="checkbox" 
                                                className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                                                checked={selectedRequests.length === filteredRequests.length && filteredRequests.length > 0}
                                                onChange={(e) => {
                                                    setSelectedRequests(e.target.checked ? filteredRequests.map(r => r.id) : []);
                                                }}
                                            />
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Request Details</th>
                                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Refund Amount</th>
                                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {filteredRequests.map((request) => {
                                        const statusConfig = getStatusConfig(request.status);
                                        const StatusIcon = statusConfig.icon;
                                        const isSelected = selectedRequests.includes(request.id);
                                        
                                        return (
                                            <tr key={request.id} className={`${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'} transition-colors ${isSelected ? 'bg-purple-50' : ''}`}>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <input
                                                        type="checkbox"
                                                        checked={isSelected}
                                                        onChange={(e) => {
                                                            if (e.target.checked) {
                                                                setSelectedRequests(prev => [...prev, request.id]);
                                                            } else {
                                                                setSelectedRequests(prev => prev.filter(id => id !== request.id));
                                                            }
                                                        }}
                                                        className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                                                    />
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div>
                                                        <p className={`font-medium text-sm ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                                            {request.returnId}
                                                        </p>
                                                        <p className="text-xs text-gray-500">Order: {request.orderNumber}</p>
                                                        <p className="text-xs text-gray-500 truncate max-w-xs">Reason: {request.reason}</p>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div>
                                                        <p className={`font-medium text-sm ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                                            {request.customerName}
                                                        </p>
                                                        <p className="text-xs text-gray-500">{request.customerEmail}</p>
                                                        {request.customerPhone && (
                                                            <p className="text-xs text-gray-500">{request.customerPhone}</p>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="space-y-1">
                                                        {request.artisanItems?.slice(0, 2).map((item, index) => (
                                                            <div key={index} className="flex items-center space-x-2">
                                                                <img 
                                                                    src={item.image || 'https://via.placeholder.com/24x24?text=Item'} 
                                                                    alt={item.name}
                                                                    className="w-6 h-6 rounded object-cover"
                                                                />
                                                                <span className="text-xs text-gray-500 truncate max-w-[120px]">
                                                                    {item.name} ×{item.quantity}
                                                                </span>
                                                            </div>
                                                        ))}
                                                        {request.artisanItems && request.artisanItems.length > 2 && (
                                                            <div className="text-xs text-gray-400">
                                                                +{request.artisanItems.length - 2} more
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div>
                                                        <span className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                                            ₹{request.artisanRefundAmount?.toLocaleString('en-IN') || '0'}
                                                        </span>
                                                        <div className="text-xs text-gray-500">{request.refundMethod}</div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.text} border ${statusConfig.border}`}>
                                                        <StatusIcon className="w-4 h-4 mr-1" />
                                                        {request.status || 'Unknown'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-xs text-gray-500">
                                                        {formatDate(request.createdAt)}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex space-x-2">
                                                        <button 
                                                            onClick={() => setShowDetails(request)}
                                                            className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                                                            title="View Details"
                                                        >
                                                            <MdVisibility className="w-4 h-4" />
                                                        </button>
                                                        <div className="relative group">
                                                            <button 
                                                                className="p-2 text-purple-600 hover:bg-purple-100 rounded-lg transition-colors"
                                                                title="Update Status"
                                                            >
                                                                <MdEdit className="w-4 h-4" />
                                                            </button>
                                                            <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-xl border border-gray-200 py-1 z-10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                                                                {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                                                                    <button
                                                                        key={key}
                                                                        onClick={() => updateReturnStatus(request.id, key)}
                                                                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors flex items-center space-x-2"
                                                                        disabled={updating}
                                                                    >
                                                                        <config.icon className="w-4 h-4" />
                                                                        <span>{config.label}</span>
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Return Request Details Modal */}
            {showDetails && (
                <ReturnDetailsModal 
                    request={showDetails}
                    onClose={() => setShowDetails(null)}
                    onStatusUpdate={(requestId, status, notes) => {
                        updateReturnStatus(requestId, status, notes);
                        setShowDetails(null);
                    }}
                    isDarkMode={isDarkMode}
                    updating={updating}
                />
            )}
        </div>
    );
};

// Optimized Return Details Modal Component
const ReturnDetailsModal = ({ request, onClose, onStatusUpdate, isDarkMode, updating }) => {
    const [selectedStatus, setSelectedStatus] = useState(request.status || 'pending');
    const [adminNotes, setAdminNotes] = useState('');

    const getRefundMethodIcon = (method) => {
        const icons = {
            bank: MdAccountBalance,
            upi: MdPhone,
            wallet: MdAccountBalanceWallet
        };
        return icons[method?.toLowerCase()] || MdAccountBalance;
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg md:rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto`}>
                {/* Header */}
                <div className="p-4 md:p-6 border-b border-gray-200 flex justify-between items-center">
                    <div>
                        <h3 className={`text-lg md:text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            Return Request Details
                        </h3>
                        <p className="text-gray-500 text-sm">Request ID: {request.returnId}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-600 rounded-lg"
                    >
                        <MdClose className="w-6 h-6" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-4 md:p-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
                        {/* Left Column - Order & Customer Info */}
                        <div className="space-y-6">
                            {/* Order Information */}
                            <div>
                                <h4 className={`text-base md:text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-4`}>
                                    Order Information
                                </h4>
                                <div className="space-y-3">
                                    {[
                                        { label: 'Order Number', value: request.orderNumber },
                                        { label: 'Request Date', value: new Date(request.createdAt?.seconds * 1000).toLocaleDateString() },
                                        { label: 'Current Status', value: request.status }
                                    ].map(({ label, value }, index) => (
                                        <div key={index} className="flex justify-between items-center text-sm">
                                            <span className="text-gray-500">{label}:</span>
                                            <span className={`${isDarkMode ? 'text-white' : 'text-gray-900'} ${label === 'Current Status' ? `px-2 py-1 rounded text-xs ${STATUS_CONFIG[value?.toLowerCase()]?.bg} ${STATUS_CONFIG[value?.toLowerCase()]?.text}` : ''}`}>
                                                {value}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Customer Information */}
                            <div>
                                <h4 className={`text-base md:text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-4`}>
                                    Customer Information
                                </h4>
                                <div className="space-y-3">
                                    {[
                                        { icon: MdInfo, value: request.customerName },
                                        { icon: MdEmail, value: request.customerEmail },
                                        { icon: MdPhone, value: request.customerPhone }
                                    ].filter(item => item.value).map(({ icon: Icon, value }, index) => (
                                        <div key={index} className="flex items-center space-x-3">
                                            <Icon className="w-4 h-4 text-gray-400" />
                                            <span className={`text-sm ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{value}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Return Reason */}
                            <div>
                                <h4 className={`text-base md:text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-4`}>
                                    Return Details
                                </h4>
                                <div className="space-y-3">
                                    <div>
                                        <span className="text-sm text-gray-500 block mb-1">Reason:</span>
                                        <span className={`text-sm ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{request.reason}</span>
                                    </div>
                                    {request.description && (
                                        <div>
                                            <span className="text-sm text-gray-500 block mb-1">Description:</span>
                                            <p className={`text-sm ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{request.description}</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Refund Information */}
                            <div>
                                <h4 className={`text-base md:text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-4`}>
                                    Refund Information
                                </h4>
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-500">Refund Amount:</span>
                                        <span className="font-bold text-green-600">
                                            ₹{request.artisanRefundAmount?.toLocaleString('en-IN')}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-500">Refund Method:</span>
                                        <div className="flex items-center space-x-2">
                                            {React.createElement(getRefundMethodIcon(request.refundMethod), {
                                                className: "w-4 h-4 text-gray-400"
                                            })}
                                            <span className={`text-sm ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                                {request.refundMethod || 'Original Method'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Column - Items & Status Update */}
                        <div className="space-y-6">
                            {/* Items to Return */}
                            <div>
                                <h4 className={`text-base md:text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-4`}>
                                    Items to Return
                                </h4>
                                <div className="space-y-3 max-h-64 overflow-y-auto">
                                    {request.artisanItems?.map((item, index) => (
                                        <div key={index} className={`flex items-center space-x-4 p-3 border rounded-lg ${isDarkMode ? 'border-gray-600' : 'border-gray-200'}`}>
                                            <img
                                                src={item.image || 'https://via.placeholder.com/60x60?text=Item'}
                                                alt={item.name}
                                                className="w-12 h-12 md:w-15 md:h-15 rounded-lg object-cover flex-shrink-0"
                                            />
                                            <div className="flex-1 min-w-0">
                                                <h5 className={`font-medium text-sm md:text-base ${isDarkMode ? 'text-white' : 'text-gray-900'} truncate`}>
                                                    {item.name}
                                                </h5>
                                                <p className="text-xs md:text-sm text-gray-500">
                                                    ₹{item.price} × {item.quantity} = ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Status Update Section */}
                            <div>
                                <h4 className={`text-base md:text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-4`}>
                                    Update Status
                                </h4>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            New Status
                                        </label>
                                        <select
                                            value={selectedStatus}
                                            onChange={(e) => setSelectedStatus(e.target.value)}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 ${
                                                isDarkMode 
                                                    ? 'bg-gray-700 border-gray-600 text-white' 
                                                    : 'bg-white border-gray-300 text-gray-900'
                                            }`}
                                        >
                                            {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                                                <option key={key} value={key}>{config.label}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Admin Notes (Optional)
                                        </label>
                                        <textarea
                                            rows={3}
                                            value={adminNotes}
                                            onChange={(e) => setAdminNotes(e.target.value)}
                                            placeholder="Add notes about this status update..."
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 resize-none ${
                                                isDarkMode 
                                                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                                                    : 'bg-white border-gray-300 placeholder-gray-500'
                                            }`}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 md:p-6 border-t border-gray-200 flex flex-col sm:flex-row sm:justify-end space-y-2 sm:space-y-0 sm:space-x-4">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-medium transition-colors"
                    >
                        Close
                    </button>
                    <button
                        onClick={() => onStatusUpdate(request.id, selectedStatus, adminNotes)}
                        disabled={updating}
                        className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center justify-center"
                    >
                        {updating && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>}
                        Update Status
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ArtisanReturnRequests;
