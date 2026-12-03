import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  Image, TextInput, StyleSheet, SafeAreaView
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';

const categories = [
  'Breakfast', 'Lunch', 'Dinner', 'Salads',
  'Soups', 'Pasta', 'Pizza', 'Chicken',
  'Seafood', 'Desserts', 'Vegetarian', 'Snacks'
];

const data = [
  ['Breakfast','Pancakes','1528207776546-365bb710ee93','Flour, milk, eggs','Mix ingredients. Fry on both sides.',20,2,320],
  ['Lunch','Rice Bowl','1546069901-ba9599a7e63c','Rice, chicken, vegetables','Cook rice and chicken. Add vegetables.',30,2,480],
  ['Dinner','Steak','1546833999-b9f581a1996d','Beef, potatoes, salt','Season beef. Grill and serve with potatoes.',35,2,650],
  ['Salads','Fresh Salad','1512621776951-a57141f2eefd','Lettuce, tomatoes, cucumber','Wash and chop vegetables. Mix with oil.',10,2,180],
  ['Soups','Vegetable Soup','1547592180-85f173990554','Carrots, potatoes, onion, broth','Chop vegetables. Simmer until tender.',30,4,220],
  ['Pasta','Italian Pasta','1473093295043-cdd812d0e601','Pasta, tomatoes, basil','Boil pasta. Prepare sauce and combine.',25,2,420],
  ['Pizza','Margherita','1574071318508-1cdbab80d002','Dough, mozzarella, tomato sauce','Add toppings. Bake at 220 C.',30,4,560],
  ['Chicken','Grilled Chicken','1532550907401-a500c9a57435','Chicken, oil, garlic','Marinate chicken. Grill until fully cooked.',35,2,380],
  ['Seafood','Salmon','1467003909585-2f8a72700288','Salmon, lemon, salt','Season salmon. Bake until cooked.',25,2,410],
  ['Desserts','Chocolate Cake','1578985545062-69928b1d9587','Flour, cocoa, eggs, sugar','Mix batter. Bake at 180 C.',45,6,450],
  ['Vegetarian','Veggie Bowl','1511690743698-d9d85f2fbf38','Avocado, rice, vegetables','Cook rice. Chop vegetables and combine.',20,2,340],
  ['Snacks','Sandwich','1528735602780-2552fd46c7af','Bread, cheese, tomatoes','Assemble sandwich and toast.',10,1,290]
];

const recipes = data.map((r,i) => ({
  id: String(i),
  category: r[0],
  name: r[1],
  image: 'https://images.unsplash.com/photo-' + r[2] + '?w=700&q=80',
  ingredients: r[3],
  instructions: r[4],
  time: String(r[5]),
  servings: String(r[6]),
  calories: String(r[7]),
  difficulty: 'Easy'
}));

const empty = {
  name: '', image: '', ingredients: '',
  instructions: '', time: '', servings: '',
  calories: '', difficulty: 'Easy'
};

export default function App() {
  const [page,setPage] = useState('Home');
  const [category,setCategory] = useState('All');
  const [favorites,setFavorites] = useState([]);
  const [mine,setMine] = useState([]);
  const [selected,setSelected] = useState(null);
  const [form,setForm] = useState(empty);
  const [editing,setEditing] = useState(null);
  const [previous,setPrevious] = useState('Home');
  const [ready,setReady] = useState(false);
  const [error,setError] = useState('');

  useEffect(() => {
    AsyncStorage.getItem('foodie-data')
      .then(value => {
        if(value) {
          const saved = JSON.parse(value);
          setFavorites(saved.favorites || []);
          setMine(saved.mine || []);
        }
      })
      .catch(console.warn)
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if(ready) {
      AsyncStorage.setItem('foodie-data',
        JSON.stringify({favorites,mine})
      ).catch(console.warn);
    }
  }, [favorites,mine,ready]);

  const toggle = id => {
    setFavorites(old => old.includes(id)
      ? old.filter(x => x !== id)
      : [...old,id]);
  };

  const open = recipe => {
    setPrevious(page);
    setSelected(recipe);
    setPage('Details');
  };

  const add = () => {
    setForm({...empty});
    setEditing(null);
    setError('');
    setPage('Form');
  };

  const edit = recipe => {
    setForm({...recipe});
    setEditing(recipe.id);
    setError('');
    setPage('Form');
  };

  const remove = id => {
    setMine(old => old.filter(r => r.id !== id));
    setFavorites(old => old.filter(x => x !== id));
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        quality: 0.5,
        base64: true
      });
      if(!result.canceled) {
        const asset = result.assets[0];
        setForm(old => ({
          ...old,
          image: asset.base64
            ? 'data:' + (asset.mimeType || 'image/jpeg') +
              ';base64,' + asset.base64
            : asset.uri
        }));
      }
    } catch(e) {
      setError('Could not open image library.');
    }
  };

  const save = () => {
    if(!form.name.trim() || !form.ingredients.trim()
      || !form.instructions.trim() || !form.image) {
      setError('Please complete all required fields and add a photo.');
      return;
    }
    const recipe = {
      ...form,
      id: editing || 'my-' + Date.now(),
      category: 'My Food'
    };
    setMine(old => editing
      ? old.map(r => r.id === editing ? recipe : r)
      : [...old,recipe]);
    setPage('My Food');
  };

  const button = (label,action) => (
    <TouchableOpacity style={s.button} onPress={action}>
      <Text style={s.buttonText}>{label}</Text>
    </TouchableOpacity>
  );

  const card = recipe => (
    <View key={recipe.id} style={s.card}>
      <TouchableOpacity onPress={() => open(recipe)}>
        <Image source={{uri:recipe.image}} style={s.photo}/>
        <Text style={s.name}>{recipe.name}</Text>
        <Text style={s.muted}>
          {recipe.time || '-'} min | {recipe.difficulty}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => toggle(recipe.id)}
        style={s.heart}>
        <Text style={{fontSize:28,color:'#e74c3c'}}>
          {favorites.includes(recipe.id) ? '♥' : '♡'}
        </Text>
      </TouchableOpacity>
      {page === 'My Food' && (
        <View style={s.row}>
          {button('Edit',() => edit(recipe))}
          {button('Delete',() => remove(recipe.id))}
        </View>
      )}
    </View>
  );

  const list = page === 'Favorites'
    ? [...recipes,...mine].filter(r => favorites.includes(r.id))
    : page === 'My Food'
      ? mine
      : recipes.filter(r => category === 'All'
          || r.category === category);

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <Text style={s.logo}>Foodie.</Text>
        <Text style={s.subtitle}>Cook something delicious</Text>
      </View>

      <ScrollView contentContainerStyle={s.content}
        keyboardShouldPersistTaps="handled">

        {page === 'Home' && (
          <>
            <Text style={s.title}>Explore recipes</Text>
            <ScrollView horizontal
              showsHorizontalScrollIndicator={false}>
              {['All',...categories,'My Food'].map(c => (
                <TouchableOpacity key={c}
                  style={[s.chip,category === c && s.active]}
                  onPress={() => c === 'My Food'
                    ? setPage('My Food') : setCategory(c)}>
                  <Text style={{color:category === c
                    ? 'white' : '#245b45'}}>{c}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </>
        )}

        {page === 'Favorites' &&
          <Text style={s.title}>Favorites</Text>}

        {page === 'My Food' && (
          <>
            <Text style={s.title}>My Recipes</Text>
            {button('+ Add New Recipe',add)}
          </>
        )}

        {['Home','Favorites','My Food'].includes(page) && (
          <>
            {list.length === 0 &&
              <Text style={s.muted}>No recipes yet.</Text>}
            {list.map(card)}
          </>
        )}

        {page === 'Details' && selected && (
          <>
            {button('Back',() => setPage(previous))}
            <Image source={{uri:selected.image}} style={s.hero}/>
            <Text style={s.title}>{selected.name}</Text>
            {button(favorites.includes(selected.id)
              ? '♥ Remove from Favorites'
              : '♡ Add to Favorites',
              () => toggle(selected.id))}
            <View style={s.info}>
              <Text>Cooking time: {selected.time || '-'} min</Text>
              <Text>Servings: {selected.servings || '-'}</Text>
              <Text>Calories: {selected.calories || '-'} kcal</Text>
              <Text>Difficulty: {selected.difficulty}</Text>
            </View>
            <Text style={s.title}>Ingredients</Text>
            <Text style={s.body}>{selected.ingredients}</Text>
            <Text style={s.title}>Instructions</Text>
            <Text style={s.body}>{selected.instructions}</Text>
          </>
        )}

        {page === 'Form' && (
          <>
            {button('Back',() => setPage('My Food'))}
            <Text style={s.title}>
              {editing ? 'Edit Recipe' : 'Add New Recipe'}
            </Text>
            {button('Upload Image',pickImage)}
            {!!form.image &&
              <Image source={{uri:form.image}} style={s.hero}/>}
            {[
              ['name','Recipe Name'],
              ['ingredients','Ingredients'],
              ['instructions','Step-by-step Instructions'],
              ['time','Cooking Time (min)'],
              ['servings','Servings'],
              ['calories','Calories'],
              ['difficulty','Difficulty']
            ].map(([key,label]) => (
              <View key={key}>
                <Text style={s.label}>{label}</Text>
                <TextInput style={s.input}
                  placeholder={label}
                  value={form[key] || ''}
                  multiline={['ingredients','instructions'].includes(key)}
                  onChangeText={value =>
                    setForm(old => ({...old,[key]:value}))}/>
              </View>
            ))}
            {!!error && <Text style={{color:'red'}}>{error}</Text>}
            {button('Save Recipe',save)}
          </>
        )}

      </ScrollView>

      <View style={s.nav}>
        {['Home','Favorites','My Food'].map(tab => (
          <TouchableOpacity key={tab}
            onPress={() => setPage(tab)}
            style={s.navItem}>
            <Text style={{fontSize:23}}>
              {tab === 'Home' ? '⌂' : tab === 'Favorites' ? '♡' : '☷'}
            </Text>
            <Text style={{color:page === tab ? '#237a57' : '#777',
              fontWeight:'bold'}}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container:{flex:1,backgroundColor:'#f5f5ed'},
  header:{padding:22,paddingTop:35,backgroundColor:'#245b45'},
  logo:{fontSize:34,fontWeight:'bold',color:'#fff'},
  subtitle:{color:'#dcebdd',fontSize:14},
  content:{padding:16,paddingBottom:30},
  title:{fontSize:23,fontWeight:'bold',color:'#245b45',marginVertical:14},
  chip:{padding:12,marginRight:8,borderRadius:22,backgroundColor:'#e0e9dc'},
  active:{backgroundColor:'#245b45'},
  card:{backgroundColor:'#fff',borderRadius:18,marginVertical:10,padding:12},
  photo:{width:'100%',height:200,borderRadius:12,backgroundColor:'#ddd'},
  hero:{width:'100%',height:260,borderRadius:16,marginVertical:12},
  name:{fontSize:20,fontWeight:'bold',marginTop:10,color:'#263b31'},
  muted:{color:'#777',marginVertical:7},
  heart:{position:'absolute',top:22,right:22,backgroundColor:'#fff',
    borderRadius:30,paddingHorizontal:10,paddingVertical:4},
  button:{backgroundColor:'#245b45',padding:14,borderRadius:10,
    marginVertical:7,marginRight:5},
  buttonText:{color:'#fff',fontWeight:'bold',textAlign:'center'},
  row:{flexDirection:'row',flexWrap:'wrap'},
  info:{backgroundColor:'#e0e9dc',padding:18,borderRadius:12,gap:10},
  body:{fontSize:16,lineHeight:26,color:'#333'},
  label:{fontWeight:'bold',marginTop:12,color:'#245b45'},
  input:{backgroundColor:'#fff',borderWidth:1,borderColor:'#ccd8cc',
    padding:14,borderRadius:10,marginVertical:7,fontSize:16},
  nav:{flexDirection:'row',backgroundColor:'#fff',borderTopWidth:1,
    borderColor:'#ddd',paddingVertical:12},
  navItem:{flex:1,alignItems:'center'}
});
