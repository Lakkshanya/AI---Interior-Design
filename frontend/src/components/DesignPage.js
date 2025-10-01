import React, { useState } from 'react';
import axios from 'axios';
import './DesignPage.css'; // Importing the CSS file

function DesignPage() {
  const [image, setImage] = useState(null);
  const [previewURL, setPreviewURL] = useState(null);
  const [theme, setTheme] = useState('Modern');
  const [dimensions, setDimensions] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]); // To track dynamic input for multiple items
  const [loading, setLoading] = useState(false);
  const [generatedImageURL, setGeneratedImageURL] = useState(null);
  const [numItems, setNumItems] = useState(1); // Track how many items the user wants to add

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    setImage(file);
    setPreviewURL(URL.createObjectURL(file));
  };

  const handleSuggest = async () => {
    const formData = new FormData();
    formData.append('image', image);
    formData.append('theme', theme);
    formData.append('dimensions', dimensions);

    setLoading(true);
    setTimeout(async () => {
      try {
        const res = await axios.post('http://localhost:5000/api/design', formData);
        setDimensions(res.data.dimensions);
        setSuggestions(res.data.suggestions);
        setLoading(false);
      } catch (err) {
        alert("Error generating suggestions");
        setLoading(false);
      }
    }, 5000); // simulate processing time
  };

  const handleGenerate = async () => {
    if (selectedItems.length === 0 || !selectedItems[0].idea || !selectedItems[0].color || !selectedItems[0].position) {
      alert("Please fill out all fields.");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("image", image); // Append the image

      // Assuming you want to work with the first selected item
      const item = selectedItems[0]; 

      const res = await axios.post('http://localhost:5000/api/generate', {
        imageName: image.name,
        idea: item.idea,
        color: item.color,
        position: item.position
      }, { responseType: 'blob' });

      const url = URL.createObjectURL(res.data);
      setGeneratedImageURL(url);
    } catch (err) {
      alert("Error generating design");
    }
  };

  const handleItemInputChange = (index, field, value) => {
    const updatedItems = [...selectedItems];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    setSelectedItems(updatedItems);
  };

  // Render input fields dynamically based on the number of items
  const renderItemInputs = () => {
    const inputs = [];
    for (let i = 0; i < numItems; i++) {
      inputs.push(
        <div key={i} className="item-inputs">
          <h4>Item {i + 1}</h4>
          <input
            placeholder="Idea"
            onChange={(e) => handleItemInputChange(i, 'idea', e.target.value)}
          />
          <input
            placeholder="Color"
            onChange={(e) => handleItemInputChange(i, 'color', e.target.value)}
          />
          <input
            placeholder="Position"
            onChange={(e) => handleItemInputChange(i, 'position', e.target.value)}
          />
        </div>
      );
    }
    return inputs;
  };

  return (
    <div className="DesignPage">
      <h1>StyloDesign</h1>

      <input type="file" accept="image/*" onChange={handleImageUpload} />
      {previewURL && <img src={previewURL} alt="preview" width="300" />}
<br></br>
<br>
</br>
      <label>Room Dimensions:</label>
      <input value={dimensions} onChange={(e) => setDimensions(e.target.value)} />
      <br></br>
      <label>Choose a Theme:</label>
      <select value={theme} onChange={(e) => setTheme(e.target.value)}>
        <option>Modern</option>
        <option>Traditional</option>
        <option>Minimalist</option>
        <option>Industrial</option>
      </select>

      <button onClick={handleSuggest}>Suggest</button>

      {loading && <p>Processing... Please wait</p>}

      {suggestions.length > 0 && (
        <div>
          <h3>Suggestions:</h3>
          {suggestions.map((s, index) => (
            <div key={index} onClick={() => setSelectedItems([s])}>
              🛋️ <strong>{s.idea}</strong> in <em>{s.color}</em> at <u>{s.position}</u>
            </div>
          ))}
        </div>
      )}

      <h3>How many items would you like to add?</h3>
      <select value={numItems} onChange={(e) => setNumItems(parseInt(e.target.value))}>
        {[...Array(5)].map((_, index) => (
          <option key={index} value={index + 1}>
            {index + 1}
          </option>
        ))}
      </select>

      <h3>Or enter custom values:</h3>
      {renderItemInputs()}

      <button onClick={handleGenerate}>Generate</button>

      {generatedImageURL && (
        <div>
          <h3>Generated Design:</h3>
          <img src={generatedImageURL} alt="Result" width="300" />
        </div>
      )}
    </div>
  );
}

export default DesignPage;
