import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getItems, getItemsByCategory, getItemsByTag, getTags, getCategories } from './services';
import type { ItemForSale, Tag, Category } from './types';
import './UserPage.css';

export default function UserPage() {
  const [items, setItems] = useState<ItemForSale[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  const labels = {
    categories: 'קטגוריות',
    electronics: 'אלקטרוניקה',
    all_tags: 'כל התגיות',
    all_categories: 'כל הקטגוריות'
  }
   const loadTags = async () => {
    try {
      const fetchedTags = await getTags();
      setTags(fetchedTags);
    } catch (error) {
      console.error('Error loading tags:', error);
    }
  };

  const loadCategories = async () => {
    try {
      const fetchedCategories = await getCategories();
      setCategories(fetchedCategories);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      let fetchedItems: ItemForSale[];
      
      if (selectedTag !== 'all') {
        fetchedItems = await getItemsByTag(selectedTag);
      } else if (selectedCategory !== 'all') {
        fetchedItems = await getItemsByCategory(selectedCategory);
      } else {
        fetchedItems = await getItems();
      }
      
      setItems(fetchedItems);
    } catch (error) {
      console.error('Error loading items:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, selectedTag]);

  useEffect(() => {
    loadTags();
    loadCategories();
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

 
  return (
    <div className="user-page">
      <header className="header">
        <h1>House Sale</h1>
        <Link to="/admin" className="admin-link">Admin Panel</Link>
      </header>

      <div className="main-content">
        <main className="items-grid">
          {loading ? (
            <div className="loading">Loading items...</div>
          ) : items.length === 0 ? (
            <div className="no-items">No items found</div>
          ) : (
            items.map(item => (
              <div key={item.id} className="item-card">
                {item.imageUrl && (
                  <img src={item.imageUrl} alt={item.name} className="item-image" />
                )}
                <div className="item-details">
                  <h3>{item.name}</h3>
                  <p className="item-category">{item.category}</p>
                  {item.description && <p className="item-description">{item.description}</p>}
                  <div className="item-tags">
                    {item.tags_list.map(tagId => {
                      const tag = tags.find(t => t.id === tagId);
                      return tag ? <span key={tagId} className="tag">{tag.name}</span> : null;
                    })}
                  </div>
                    <p className="item-price">{item.price.toFixed(2)} ₪</p>
                </div>
              </div>
            ))
          )}
        </main>

        <aside className="sidebar">
          <div className="filter-section">
            <h3>{labels.categories}</h3>
            <ul className="filter-list">
              <li>
                <button
                  className={selectedCategory === 'all' ? 'active' : ''}
                  onClick={() => {
                    setSelectedCategory('all');
                    setSelectedTag('all');
                  }}
                >
                  {labels.all_categories}
                </button>
              </li>
              {categories.map(cat => (
                <li key={cat.id}>
                  <button
                    className={selectedCategory === cat.id ? 'active' : ''}
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      setSelectedTag('all');
                    }}
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="filter-section">
            <h3> {labels.all_tags}</h3>
            <ul className="filter-list">
              <li>
                <button
                  className={selectedTag === 'all' ? 'active' : ''}
                  onClick={() => setSelectedTag('all')}
                >
                  {labels.all_tags}
                </button>
              </li>
              {tags.map(tag => (
                <li key={tag.id}>
                  <button
                    className={selectedTag === tag.id ? 'active' : ''}
                    onClick={() => {
                      setSelectedTag(tag.id);
                      setSelectedCategory('all');
                    }}
                  >
                    {tag.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
