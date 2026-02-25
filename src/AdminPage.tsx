import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { auth, googleProvider } from './firebase';
import { getItems, addItem, updateItem, deleteItem, getTags, addTag, uploadImage } from './services';
import type { ItemForSale, Tag, User } from './types';
import './AdminPage.css';

export default function AdminPage() {
  const [items, setItems] = useState<ItemForSale[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [editingItem, setEditingItem] = useState<ItemForSale | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState<Partial<ItemForSale>>({
    name: '',
    price: 0,
    category: 'furniture',
    tags_list: [],
    imageUrl: '',
    description: ''
  });
   

  const loadData = async () => {
    try {
      const [fetchedItems, fetchedTags] = await Promise.all([
        getItems(),
        getTags()
      ]);
      setItems(fetchedItems);
      setTags(fetchedTags);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };


  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Error signing in:', error);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };
   
  

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await updateItem(editingItem.id, formData);
      } else {
        await addItem(formData as Omit<ItemForSale, 'id'>);
      }
      resetForm();
      loadData();
    } catch (error) {
      console.error('Error saving item:', error);
    }
  };

  const handleEdit = (item: ItemForSale) => {
    setEditingItem(item);
    setFormData(item);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await deleteItem(id);
        loadData();
      } catch (error) {
        console.error('Error deleting item:', error);
      }
    }
  };

  const handleAddTag = async () => {
    if (newTag.trim()) {
      try {
        await addTag({ name: newTag.trim() });
        setNewTag('');
        loadData();
      } catch (error) {
        console.error('Error adding tag:', error);
      }
    }
  };

  const handleImageUpload = async (fileName: string) => {
    if (!fileName || fileName.trim() === '') {
      const errorMessage = 'No file selected for upload';
      console.warn(errorMessage);
      alert(errorMessage);
      return;
    } 
    try {
      const url = await uploadImage(new File([fileName], fileName));
      setFormData({ ...formData, imageUrl: url });
    } catch (error) {
      console.error('Error uploading image:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      price: 0,
      category: 'furniture',
      tags_list: [],
      imageUrl: '',
      description: ''
    });
    setEditingItem(null);
    setShowForm(false);
  };

  const toggleTag = (tagId: string) => {
    const currentTags = formData.tags_list || [];
    const newTags = currentTags.includes(tagId)
      ? currentTags.filter(id => id !== tagId)
      : [...currentTags, tagId];
    setFormData({ ...formData, tags_list: newTags });
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        const mappedUser: User = {
          id: firebaseUser.uid,
          name: firebaseUser.displayName || 'Unknown',
          email: firebaseUser.email || '',
        };
        setUser(mappedUser);
        const allowedUuid = import.meta.env.VITE_ADMIN_UUID || "";
        if (allowedUuid === mappedUser.id) {
          loadData();
        } else {
          signOut(auth);
          alert('You are not authorized to access the admin panel.');
          navigate('/');
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => {
      unsubscribe();
      if (auth.currentUser) {
        signOut(auth);
      }
    };
  }, []);

  const navigate = useNavigate();
  
  if (loading) {
    return (
      <div className="admin-page">
        <div className="auth-container">
          <div className="loading">Loading...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="admin-page">
        <div className="auth-container">
          <div className="auth-box">
            <h1>Admin Panel</h1>
            <p>Please sign in to access the admin panel</p>
            <button onClick={handleSignIn} className="btn-google">
              Sign in with Google
            </button>
            <Link to="/" className="back-link">Back to Store</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <header className="header">
        <h1>Admin Panel</h1>
        <div className="header-actions">
          <span className="user-email">{user.email}</span>
          <button onClick={handleSignOut} className="btn-signout">Sign Out</button>
          <Link to="/" className="back-link">Back to Store</Link>
        </div>
      </header>

      <div className="admin-content">
        <div className="controls">
          <button onClick={() => setShowForm(!showForm)} className="btn-primary">
            {showForm ? 'Cancel' : 'Add New Item'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} className="item-form">
            <h2>{editingItem ? 'Edit Item' : 'Add New Item'}</h2>
            
            <div className="form-group">
              <label>Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Price *</label>
              <input
                type="number"
                step="0.01"
                value={formData.price}
                onChange={e => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                required
              />
            </div>

            <div className="form-group">
              <label>Category *</label>
              <select
                value={formData.category}
                onChange={e => setFormData({ ...formData, category: e.target.value })}
                required
              >
                <option value="furniture">Furniture</option>
                <option value="electronics">Electronics</option>
                <option value="appliances">Appliances</option>
                <option value="decor">Decor</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Upload an Image</label>
              <input
                type="file"
                value={formData.imageUrl}
                onChange={e  => {handleImageUpload(e.target.files ? e.target.files[0].name : '') }}
                accept="image/*"
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>

            <div className="form-group">
              <label>Tags</label>
              <div className="tags-selector">
                {tags.map(tag => (
                  <label key={tag.id} className="tag-checkbox">
                    <input
                      type="checkbox"
                      checked={formData.tags_list?.includes(tag.id)}
                      onChange={() => toggleTag(tag.id)}
                    />
                    {tag.name}
                  </label>
                ))}
              </div>
              <div className="add-tag">
                <input
                  type="text"
                  placeholder="New tag name"
                  value={newTag}
                  onChange={e => setNewTag(e.target.value)}
                />
                <button type="button" onClick={handleAddTag}>Add Tag</button>
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-primary">
                {editingItem ? 'Update Item' : 'Create Item'}
              </button>
              <button type="button" onClick={resetForm} className="btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="items-list">
          <h2>All Items ({items.length})</h2>
          {items.length === 0 ? (
            <p className="no-items">No items yet. Add your first item!</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Tags</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item.id}>
                    <td>{item.name}</td>
                    <td className="capitalize">{item.category}</td>
                    <td>${item.price.toFixed(2)}</td>
                    <td>
                      {item.tags_list.map(tagId => {
                        const tag = tags.find(t => t.id === tagId);
                        return tag ? (
                          <span key={tagId} className="tag-badge">{tag.name}</span>
                        ) : null;
                      })}
                    </td>
                    <td className="actions">
                      <button onClick={() => handleEdit(item)} className="btn-edit">
                        Edit
                      </button>
                      <button onClick={() => handleDelete(item.id)} className="btn-delete">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
