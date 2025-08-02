// Firebase Storage Service for CarCare Pakistan
import {
  ref,
  uploadBytes,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
  listAll,
  getMetadata,
  updateMetadata
} from 'firebase/storage';
import { storage } from '../config/firebase.js';
import firebaseAuthService from './firebaseAuth.js';

class FirebaseStorageService {
  constructor() {
    this.storagePaths = {
      receipts: 'receipts',
      vehiclePhotos: 'vehicle-photos',
      profilePhotos: 'profile-photos',
      maintenancePhotos: 'maintenance-photos',
      documents: 'documents'
    };
  }

  // Helper method to get current user ID
  getCurrentUserId() {
    const user = firebaseAuthService.getCurrentUser();
    if (!user) {
      throw new Error('User not authenticated');
    }
    return user.uid;
  }

  // Helper method to generate file path
  generateFilePath(category, fileName, vehicleId = null) {
    const userId = this.getCurrentUserId();
    const timestamp = Date.now();
    const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
    
    if (vehicleId) {
      return `${category}/${userId}/${vehicleId}/${timestamp}_${sanitizedFileName}`;
    } else {
      return `${category}/${userId}/${timestamp}_${sanitizedFileName}`;
    }
  }

  // Helper method to compress image
  async compressImage(file, maxWidth = 1920, maxHeight = 1080, quality = 0.8) {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        // Calculate new dimensions
        let { width, height } = img;
        
        if (width > height) {
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = (width * maxHeight) / height;
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        // Draw and compress
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(resolve, 'image/jpeg', quality);
      };

      img.src = URL.createObjectURL(file);
    });
  }

  // Upload receipt photo
  async uploadReceiptPhoto(file, expenseId, vehicleId) {
    try {
      // Compress image before upload
      const compressedFile = await this.compressImage(file, 1200, 1600, 0.85);
      
      const filePath = this.generateFilePath(
        this.storagePaths.receipts, 
        `receipt_${expenseId}_${file.name}`,
        vehicleId
      );
      
      const storageRef = ref(storage, filePath);
      
      // Add metadata
      const metadata = {
        contentType: compressedFile.type,
        customMetadata: {
          userId: this.getCurrentUserId(),
          vehicleId: vehicleId,
          expenseId: expenseId,
          originalName: file.name,
          uploadedAt: new Date().toISOString(),
          category: 'receipt'
        }
      };

      const uploadTask = uploadBytesResumable(storageRef, compressedFile, metadata);
      
      return new Promise((resolve, reject) => {
        uploadTask.on('state_changed',
          (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            console.log(`Receipt upload progress: ${progress}%`);
          },
          (error) => {
            console.error('Receipt upload error:', error);
            reject({ success: false, error: error.message });
          },
          async () => {
            try {
              const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
              resolve({
                success: true,
                url: downloadURL,
                path: filePath,
                size: compressedFile.size,
                metadata: metadata.customMetadata
              });
            } catch (error) {
              reject({ success: false, error: error.message });
            }
          }
        );
      });
    } catch (error) {
      console.error('Error uploading receipt photo:', error);
      return { success: false, error: error.message };
    }
  }

  // Upload vehicle photo
  async uploadVehiclePhoto(file, vehicleId, photoType = 'general') {
    try {
      const compressedFile = await this.compressImage(file, 1600, 1200, 0.9);
      
      const filePath = this.generateFilePath(
        this.storagePaths.vehiclePhotos,
        `${photoType}_${file.name}`,
        vehicleId
      );
      
      const storageRef = ref(storage, filePath);
      
      const metadata = {
        contentType: compressedFile.type,
        customMetadata: {
          userId: this.getCurrentUserId(),
          vehicleId: vehicleId,
          photoType: photoType,
          originalName: file.name,
          uploadedAt: new Date().toISOString(),
          category: 'vehicle'
        }
      };

      const uploadResult = await uploadBytes(storageRef, compressedFile, metadata);
      const downloadURL = await getDownloadURL(uploadResult.ref);

      return {
        success: true,
        url: downloadURL,
        path: filePath,
        size: compressedFile.size,
        metadata: metadata.customMetadata
      };
    } catch (error) {
      console.error('Error uploading vehicle photo:', error);
      return { success: false, error: error.message };
    }
  }

  // Upload maintenance photo
  async uploadMaintenancePhoto(file, maintenanceId, vehicleId) {
    try {
      const compressedFile = await this.compressImage(file, 1200, 1600, 0.85);
      
      const filePath = this.generateFilePath(
        this.storagePaths.maintenancePhotos,
        `maintenance_${maintenanceId}_${file.name}`,
        vehicleId
      );
      
      const storageRef = ref(storage, filePath);
      
      const metadata = {
        contentType: compressedFile.type,
        customMetadata: {
          userId: this.getCurrentUserId(),
          vehicleId: vehicleId,
          maintenanceId: maintenanceId,
          originalName: file.name,
          uploadedAt: new Date().toISOString(),
          category: 'maintenance'
        }
      };

      const uploadResult = await uploadBytes(storageRef, compressedFile, metadata);
      const downloadURL = await getDownloadURL(uploadResult.ref);

      return {
        success: true,
        url: downloadURL,
        path: filePath,
        size: compressedFile.size,
        metadata: metadata.customMetadata
      };
    } catch (error) {
      console.error('Error uploading maintenance photo:', error);
      return { success: false, error: error.message };
    }
  }

  // Upload profile photo
  async uploadProfilePhoto(file) {
    try {
      const compressedFile = await this.compressImage(file, 400, 400, 0.9);
      
      const filePath = this.generateFilePath(
        this.storagePaths.profilePhotos,
        `profile_${file.name}`
      );
      
      const storageRef = ref(storage, filePath);
      
      const metadata = {
        contentType: compressedFile.type,
        customMetadata: {
          userId: this.getCurrentUserId(),
          originalName: file.name,
          uploadedAt: new Date().toISOString(),
          category: 'profile'
        }
      };

      const uploadResult = await uploadBytes(storageRef, compressedFile, metadata);
      const downloadURL = await getDownloadURL(uploadResult.ref);

      return {
        success: true,
        url: downloadURL,
        path: filePath,
        size: compressedFile.size,
        metadata: metadata.customMetadata
      };
    } catch (error) {
      console.error('Error uploading profile photo:', error);
      return { success: false, error: error.message };
    }
  }

  // Upload document
  async uploadDocument(file, documentType, vehicleId = null) {
    try {
      const filePath = this.generateFilePath(
        this.storagePaths.documents,
        `${documentType}_${file.name}`,
        vehicleId
      );
      
      const storageRef = ref(storage, filePath);
      
      const metadata = {
        contentType: file.type,
        customMetadata: {
          userId: this.getCurrentUserId(),
          vehicleId: vehicleId || '',
          documentType: documentType,
          originalName: file.name,
          uploadedAt: new Date().toISOString(),
          category: 'document'
        }
      };

      const uploadResult = await uploadBytes(storageRef, file, metadata);
      const downloadURL = await getDownloadURL(uploadResult.ref);

      return {
        success: true,
        url: downloadURL,
        path: filePath,
        size: file.size,
        metadata: metadata.customMetadata
      };
    } catch (error) {
      console.error('Error uploading document:', error);
      return { success: false, error: error.message };
    }
  }

  // Delete file
  async deleteFile(filePath) {
    try {
      const fileRef = ref(storage, filePath);
      await deleteObject(fileRef);
      return { success: true };
    } catch (error) {
      console.error('Error deleting file:', error);
      return { success: false, error: error.message };
    }
  }

  // Get file metadata
  async getFileMetadata(filePath) {
    try {
      const fileRef = ref(storage, filePath);
      const metadata = await getMetadata(fileRef);
      return { success: true, metadata };
    } catch (error) {
      console.error('Error getting file metadata:', error);
      return { success: false, error: error.message };
    }
  }

  // List user files
  async listUserFiles(category = null, vehicleId = null) {
    try {
      const userId = this.getCurrentUserId();
      let folderPath;

      if (category && vehicleId) {
        folderPath = `${category}/${userId}/${vehicleId}`;
      } else if (category) {
        folderPath = `${category}/${userId}`;
      } else {
        folderPath = userId;
      }

      const folderRef = ref(storage, folderPath);
      const result = await listAll(folderRef);
      
      const files = await Promise.all(
        result.items.map(async (itemRef) => {
          try {
            const [url, metadata] = await Promise.all([
              getDownloadURL(itemRef),
              getMetadata(itemRef)
            ]);
            
            return {
              name: itemRef.name,
              path: itemRef.fullPath,
              url,
              size: metadata.size,
              contentType: metadata.contentType,
              timeCreated: metadata.timeCreated,
              customMetadata: metadata.customMetadata || {}
            };
          } catch (error) {
            console.error(`Error processing file ${itemRef.name}:`, error);
            return null;
          }
        })
      );

      return {
        success: true,
        files: files.filter(file => file !== null)
      };
    } catch (error) {
      console.error('Error listing user files:', error);
      return { success: false, error: error.message };
    }
  }

  // Get storage usage
  async getStorageUsage() {
    try {
      const userId = this.getCurrentUserId();
      const userFolderRef = ref(storage, userId);
      const result = await listAll(userFolderRef);
      
      let totalSize = 0;
      const categoryUsage = {};

      await Promise.all(
        result.items.map(async (itemRef) => {
          try {
            const metadata = await getMetadata(itemRef);
            totalSize += metadata.size;
            
            const category = metadata.customMetadata?.category || 'unknown';
            if (!categoryUsage[category]) {
              categoryUsage[category] = { size: 0, count: 0 };
            }
            categoryUsage[category].size += metadata.size;
            categoryUsage[category].count += 1;
          } catch (error) {
            console.error(`Error getting metadata for ${itemRef.name}:`, error);
          }
        })
      );

      return {
        success: true,
        totalSize,
        totalSizeMB: (totalSize / (1024 * 1024)).toFixed(2),
        categoryUsage,
        fileCount: result.items.length
      };
    } catch (error) {
      console.error('Error getting storage usage:', error);
      return { success: false, error: error.message };
    }
  }

  // Batch delete files
  async batchDeleteFiles(filePaths) {
    try {
      const deletePromises = filePaths.map(path => {
        const fileRef = ref(storage, path);
        return deleteObject(fileRef);
      });

      await Promise.all(deletePromises);
      return { success: true, deletedCount: filePaths.length };
    } catch (error) {
      console.error('Error in batch delete:', error);
      return { success: false, error: error.message };
    }
  }

  // Clean up old files (files older than specified days)
  async cleanupOldFiles(category, daysOld = 30) {
    try {
      const result = await this.listUserFiles(category);
      if (!result.success) {
        throw new Error(result.error);
      }

      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysOld);

      const oldFiles = result.files.filter(file => {
        const fileDate = new Date(file.timeCreated);
        return fileDate < cutoffDate;
      });

      if (oldFiles.length === 0) {
        return { success: true, message: 'No old files to clean up', deletedCount: 0 };
      }

      const filePaths = oldFiles.map(file => file.path);
      const deleteResult = await this.batchDeleteFiles(filePaths);

      return {
        success: true,
        message: `Cleaned up ${deleteResult.deletedCount} old files`,
        deletedCount: deleteResult.deletedCount
      };
    } catch (error) {
      console.error('Error cleaning up old files:', error);
      return { success: false, error: error.message };
    }
  }

  // Get file download URL
  async getDownloadUrl(filePath) {
    try {
      const fileRef = ref(storage, filePath);
      const url = await getDownloadURL(fileRef);
      return { success: true, url };
    } catch (error) {
      console.error('Error getting download URL:', error);
      return { success: false, error: error.message };
    }
  }

  // Upload with progress tracking
  async uploadWithProgress(file, category, options = {}, onProgress = null) {
    try {
      const { vehicleId, documentType, photoType } = options;
      
      let filePath;
      let metadata;

      switch (category) {
        case 'receipt':
          filePath = this.generateFilePath(this.storagePaths.receipts, file.name, vehicleId);
          break;
        case 'vehicle':
          filePath = this.generateFilePath(this.storagePaths.vehiclePhotos, file.name, vehicleId);
          break;
        case 'maintenance':
          filePath = this.generateFilePath(this.storagePaths.maintenancePhotos, file.name, vehicleId);
          break;
        case 'document':
          filePath = this.generateFilePath(this.storagePaths.documents, file.name, vehicleId);
          break;
        default:
          throw new Error('Invalid category');
      }

      const storageRef = ref(storage, filePath);
      
      metadata = {
        contentType: file.type,
        customMetadata: {
          userId: this.getCurrentUserId(),
          vehicleId: vehicleId || '',
          originalName: file.name,
          uploadedAt: new Date().toISOString(),
          category: category,
          ...(documentType && { documentType }),
          ...(photoType && { photoType })
        }
      };

      const uploadTask = uploadBytesResumable(storageRef, file, metadata);

      return new Promise((resolve, reject) => {
        uploadTask.on('state_changed',
          (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            if (onProgress) {
              onProgress(progress);
            }
          },
          (error) => {
            console.error('Upload error:', error);
            reject({ success: false, error: error.message });
          },
          async () => {
            try {
              const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
              resolve({
                success: true,
                url: downloadURL,
                path: filePath,
                size: file.size,
                metadata: metadata.customMetadata
              });
            } catch (error) {
              reject({ success: false, error: error.message });
            }
          }
        );
      });
    } catch (error) {
      console.error('Error in upload with progress:', error);
      return { success: false, error: error.message };
    }
  }
}

// Create and export singleton instance
const firebaseStorageService = new FirebaseStorageService();
export default firebaseStorageService;

