import * as THREE from 'three';

const pieceNames = new Set(['King', 'Queen', 'Rook', 'Bishop', 'Knight', 'Pawn']);
const materialNames = new Set(['white piece', 'black piece']);

export function populateBoard(scene) {
  const pieceTemplates = new Map();
  const materialTemplates = new Map();
  let hasBoard = false;

  scene.traverse(object => {
    if (object.isMesh) {
      if (pieceNames.has(object.name)) {
        pieceTemplates.set(object.name, object);
        object.visible = false;
      }
      if (materialNames.has(object.material.name)) {
        materialTemplates.set(object.material.name, object.material);
      }
      if (object.name === 'Board') {
        hasBoard = true;
      }
    }
  });

  // Create board and squares if no object named 'Board' exists
  if (!hasBoard) {
    const squareGeometry = new THREE.PlaneGeometry(1, 1);
    const whiteSquareMaterial = new THREE.MeshStandardMaterial({ color: 0xd0d0d0 });
    const blackSquareMaterial = new THREE.MeshStandardMaterial({ color: 0x2b2b2b });

    for (let row = 0; row < 8; row++) {
      for (let column = 0; column < 8; column++) {
        const squareMaterial = (row + column) % 2 === 0
          ? whiteSquareMaterial
          : blackSquareMaterial;
        const square = new THREE.Mesh(squareGeometry, squareMaterial);
        square.name = (row + column) % 2 === 0 ? 'white square' : 'black square';
        square.position.set(column - 3.5, 0, row - 3.5);
        square.rotation.x = -Math.PI / 2;
        scene.add(square);
      }
    }
  }

  // if material templates are missing, create default materials
  if (!materialTemplates.has('white piece')) {
    materialTemplates.set('white piece', new THREE.MeshStandardMaterial({ color: 0xe0e0e0 }));
  }
  if (!materialTemplates.has('black piece')) {
    materialTemplates.set('black piece', new THREE.MeshStandardMaterial({ color: 0x606060 }));
  } 

  // Test we have every piece and material template
  let hasEveryThing = true;
  for (const name of pieceNames) {
    if (!pieceTemplates.has(name)) {
      console.warn(`Missing piece template: ${name}`);
      hasEveryThing = false;
    }
  }
  for (const name of materialNames) {
    if (!materialTemplates.has(name)) {
      console.warn(`Missing material template: ${name}`);
      hasEveryThing = false;
    }
  }
  if (!hasEveryThing) {
    console.error('Missing some piece or material templates.');
    return;
  }

  // Create white pawns
  for (let i = 0; i < 8; i++) {
    const pawnTemplate = pieceTemplates.get('Pawn');
    const material = materialTemplates.get('white piece');
    const pawn = pawnTemplate.clone();
    pawn.material = material;
    pawn.position.set(i - 3.5, 0, 2.5);
    pawn.visible = true;
    scene.add(pawn);
  }

  // Create white rooks
  for (let i of [0, 7]) {
    const rookTemplate = pieceTemplates.get('Rook');
    const material = materialTemplates.get('white piece');
    const rook = rookTemplate.clone();
    rook.material = material;
    rook.position.set(i - 3.5, 0, 3.5);
    rook.visible = true;
    scene.add(rook);
  }

  // Create white knights
  for (let i of [1, 6]) {
    const knightTemplate = pieceTemplates.get('Knight');
    const material = materialTemplates.get('white piece');
    const knight = knightTemplate.clone();
    knight.material = material;
    knight.position.set(i - 3.5, 0, 3.5);
    knight.visible = true;
    scene.add(knight);
  }

  // Create white bishops
  for (let i of [2, 5]) {
    const bishopTemplate = pieceTemplates.get('Bishop');
    const material = materialTemplates.get('white piece');
    const bishop = bishopTemplate.clone();
    bishop.material = material;
    bishop.position.set(i - 3.5, 0, 3.5);
    bishop.visible = true;
    scene.add(bishop);
  }

  // Create white queen
  {
    const queenTemplate = pieceTemplates.get('Queen');
    const material = materialTemplates.get('white piece');
    const queen = queenTemplate.clone();
    queen.material = material;
    queen.position.set(3 - 3.5, 0, 3.5);
    queen.visible = true;
    scene.add(queen);
  }

  // Create white king
  {
    const kingTemplate = pieceTemplates.get('King');
    const material = materialTemplates.get('white piece');
    const king = kingTemplate.clone();
    king.material = material;
    king.position.set(4 - 3.5, 0, 3.5);
    king.visible = true;
    scene.add(king);
  }

  // Create black pawns
  for (let i = 0; i < 8; i++) {
    const pawnTemplate = pieceTemplates.get('Pawn');
    const material = materialTemplates.get('black piece');
    const pawn = pawnTemplate.clone();
    pawn.material = material;
    pawn.position.set(i - 3.5, 0, -2.5);
    pawn.visible = true;
    scene.add(pawn);
  }

  // Create black rooks
  for (let i of [0, 7]) {
    const rookTemplate = pieceTemplates.get('Rook');
    const material = materialTemplates.get('black piece');
    const rook = rookTemplate.clone();
    rook.material = material;
    rook.position.set(i - 3.5, 0, -3.5);
    rook.visible = true;
    scene.add(rook);
  }

  // Create black knights
  for (let i of [1, 6]) {
    const knightTemplate = pieceTemplates.get('Knight');
    const material = materialTemplates.get('black piece');
    const knight = knightTemplate.clone();
    knight.material = material;
    knight.position.set(i - 3.5, 0, -3.5);
    knight.visible = true;
    scene.add(knight);
  }

  // Create black bishops
  for (let i of [2, 5]) {
    const bishopTemplate = pieceTemplates.get('Bishop');
    const material = materialTemplates.get('black piece');
    const bishop = bishopTemplate.clone();
    bishop.material = material;
    bishop.position.set(i - 3.5, 0, -3.5);
    bishop.visible = true;
    scene.add(bishop);
  }

  // Create black queen
  {
    const queenTemplate = pieceTemplates.get('Queen');
    const material = materialTemplates.get('black piece');
    const queen = queenTemplate.clone();
    queen.material = material;
    queen.position.set(3 - 3.5, 0, -3.5);
    queen.visible = true;
    scene.add(queen);
  }

  // Create black king
  {
    const kingTemplate = pieceTemplates.get('King');
    const material = materialTemplates.get('black piece');
    const king = kingTemplate.clone();
    king.material = material;
    king.position.set(4 - 3.5, 0, -3.5);
    king.visible = true;
    scene.add(king);
  }
}
