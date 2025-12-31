
import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  getDocs, 
  setDoc, 
  doc, 
  getDoc,
  deleteDoc, 
  query, 
  where,
  addDoc,
  terminate,
  clearIndexedDbPersistence
} from 'firebase/firestore';
import { WritingModel, License } from '../types';

const firebaseConfig = {
  apiKey: "AIzaSyDRRwzI1vmJzJ2U_ml97XT8TlR9ZLQ2eds",
  authDomain: "scriptmimic-ai.firebaseapp.com",
  projectId: "scriptmimic-ai",
  storageBucket: "scriptmimic-ai.firebasestorage.app",
  messagingSenderId: "113827431284",
  appId: "1:113827431284:web:c4699d48330c9f1eb4a221",
  measurementId: "G-BBZ35NVMH0"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export const WritingModelService = {
  getModels: async (licenseKey: string): Promise<WritingModel[]> => {
    const q = query(
      collection(db, 'models'), 
      where('ownerKey', '==', licenseKey)
    );
    const snapshot = await getDocs(q);
    const models = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as WritingModel));
    return models.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  },

  saveModel: async (model: WritingModel): Promise<void> => {
    await setDoc(doc(db, 'models', model.id), model);
  },

  deleteModel: async (id: string): Promise<void> => {
    await deleteDoc(doc(db, 'models', id));
  }
};

export const LicenseService = {
  forceSync: async () => {
    try {
      await terminate(db);
      await clearIndexedDbPersistence(db);
      window.location.reload();
    } catch (err) {
      console.error("Lỗi khi dọn dẹp cache:", err);
      window.location.reload();
    }
  },

  getLicenses: async (): Promise<License[]> => {
    const q = query(collection(db, 'licenses'));
    const snapshot = await getDocs(q);
    const licenses = snapshot.docs.map(doc => {
      const data = doc.data();
      return { 
        ...data,
        id: doc.id,
      } as License;
    });
    return licenses.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  },

  createLicense: async (role: 'admin' | 'user' = 'user'): Promise<License> => {
    const newKey = 'STUDIO-' + Math.random().toString(36).substring(2, 10).toUpperCase();
    const licenseData = {
      key: newKey,
      createdAt: Date.now(),
      role: role
    };
    const docRef = await addDoc(collection(db, 'licenses'), licenseData);
    return { id: docRef.id, ...licenseData };
  },

  deleteLicense: async (id: string): Promise<void> => {
    try {
      // 1. Lấy thông tin license để biết mã key là gì
      const licenseSnap = await getDoc(doc(db, 'licenses', id));
      
      if (licenseSnap.exists()) {
        const licenseData = licenseSnap.data() as License;
        const licenseKey = licenseData.key;

        // 2. Tìm tất cả các model được tạo bởi license này
        const q = query(collection(db, 'models'), where('ownerKey', '==', licenseKey));
        const modelSnapshot = await getDocs(q);
        
        // 3. Xóa toàn bộ các model liên quan
        const deleteModelPromises = modelSnapshot.docs.map(modelDoc => 
          deleteDoc(doc(db, 'models', modelDoc.id))
        );
        
        await Promise.all(deleteModelPromises);
        console.log(`Đã dọn dẹp ${deleteModelPromises.length} models liên quan đến key: ${licenseKey}`);
      }

      // 4. Cuối cùng mới xóa License
      await deleteDoc(doc(db, 'licenses', id));
    } catch (error) {
      console.error("Lỗi trong quá trình xóa tuần tự:", error);
      throw error;
    }
  },

  validateKey: async (key: string): Promise<'admin' | 'user' | 'invalid'> => {
    if (key === 'Admin-Studio') return 'admin';
    const q = query(collection(db, 'licenses'), where('key', '==', key));
    const snapshot = await getDocs(q);
    if (snapshot.empty) return 'invalid';
    const data = snapshot.docs[0].data() as License;
    return data.role || 'user';
  }
};
