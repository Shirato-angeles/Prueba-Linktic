-- Seed products data
INSERT INTO public.products (name, description, price, category, image, stock, rating, reviews_count) VALUES
  ('MacBook Pro 16"', 'Laptop profesional con chip M3 Pro, 18GB RAM y 512GB SSD. Pantalla Liquid Retina XDR.', 2499.99, 'Electrónica', 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400', 15, 4.8, 234),
  ('iPhone 15 Pro', 'Smartphone con chip A17 Pro, cámara de 48MP y diseño de titanio.', 1199.99, 'Electrónica', 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=400', 25, 4.7, 512),
  ('AirPods Pro 2', 'Auriculares inalámbricos con cancelación activa de ruido y audio espacial.', 249.99, 'Electrónica', 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=400', 50, 4.6, 891),
  ('iPad Air', 'Tablet con chip M2, pantalla Liquid Retina de 10.9" y compatibilidad con Apple Pencil.', 599.99, 'Electrónica', 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400', 30, 4.5, 156),
  
  ('Camiseta Premium', 'Camiseta de algodón orgánico 100%, corte moderno y costuras reforzadas.', 29.99, 'Ropa', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400', 100, 4.3, 89),
  ('Jeans Slim Fit', 'Pantalón vaquero de corte ajustado, denim premium con elastano.', 79.99, 'Ropa', 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400', 60, 4.4, 167),
  ('Zapatillas Running', 'Zapatillas deportivas con amortiguación avanzada y suela de goma antideslizante.', 129.99, 'Ropa', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400', 45, 4.6, 324),
  ('Chaqueta Impermeable', 'Chaqueta ligera con membrana impermeable y transpirable.', 149.99, 'Ropa', 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400', 35, 4.2, 78),
  
  ('Sofá Modular', 'Sofá de 3 plazas con tapizado de tela antimanchas y estructura de madera.', 899.99, 'Hogar', 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400', 8, 4.7, 45),
  ('Lámpara de Pie', 'Lámpara LED regulable con diseño minimalista y base de mármol.', 159.99, 'Hogar', 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400', 25, 4.4, 112),
  ('Set de Sartenes', 'Juego de 3 sartenes antiadherentes con mango ergonómico resistente al calor.', 89.99, 'Hogar', 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400', 40, 4.5, 203),
  ('Aspiradora Robot', 'Robot aspirador con mapeo inteligente, control por app y autonomía de 120 min.', 399.99, 'Hogar', 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400', 20, 4.3, 87),
  
  ('Balón de Fútbol Pro', 'Balón oficial tamaño 5 con tecnología de vuelo estable y cosido térmico.', 39.99, 'Deportes', 'https://images.unsplash.com/photo-1614632537423-1e6c2e7e0aab?w=400', 70, 4.6, 156),
  ('Mancuernas Ajustables', 'Set de mancuernas con peso ajustable de 2.5kg a 24kg cada una.', 299.99, 'Deportes', 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400', 15, 4.8, 234),
  ('Esterilla de Yoga', 'Esterilla ecológica de TPE con superficie antideslizante, 6mm de grosor.', 34.99, 'Deportes', 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400', 55, 4.4, 189),
  ('Bicicleta de Montaña', 'Bicicleta MTB con cuadro de aluminio, suspensión delantera y 21 velocidades.', 599.99, 'Deportes', 'https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?w=400', 10, 4.5, 67),
  
  ('El Arte de la Guerra', 'Edición especial ilustrada del clásico de Sun Tzu sobre estrategia.', 24.99, 'Libros', 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400', 80, 4.7, 423),
  ('Cien Años de Soledad', 'La obra maestra de Gabriel García Márquez en edición conmemorativa.', 19.99, 'Libros', 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400', 65, 4.9, 1024),
  ('Sapiens', 'Breve historia de la humanidad por Yuval Noah Harari.', 22.99, 'Libros', 'https://images.unsplash.com/photo-1589998059171-988d887df646?w=400', 45, 4.6, 756),
  ('Atomic Habits', 'Guía práctica para crear buenos hábitos y romper los malos.', 18.99, 'Libros', 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400', 90, 4.8, 892)
ON CONFLICT DO NOTHING;
