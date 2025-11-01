
window.addEventListener('load', function () {
  let canv, ctx; // canvas and context : global variables (I know :( )
  let maxx, maxy; // canvas sizes (in pixels)

  let radius; // hexagons radius (and side length)
  let grid; // array of hexagons
  let nbx, nby; // grid size (in elements, not pixels)
  let orgx, orgy;
  let events;
  let dots;

  let SPEED = 0.2;
  // for animation
  let click;

  // shortcuts for Math.…

  const mrandom = Math.random;
  const mfloor = Math.floor;
  const mround = Math.round;
  const mceil = Math.ceil;
  const mabs = Math.abs;
  const mmin = Math.min;
  const mmax = Math.max;

  const mPI = Math.PI;
  const mPIS2 = Math.PI / 2;
  const m2PI = Math.PI * 2;
  const msin = Math.sin;
  const mcos = Math.cos;
  const matan2 = Math.atan2;

  const mhypot = Math.hypot;
  const msqrt = Math.sqrt;

  const rac3 = msqrt(3);
  const rac3s2 = rac3 / 2;
  const mPIS3 = Math.PI / 3;

  //-----------------------------------------------------------------------------
  // miscellaneous functions
  //-----------------------------------------------------------------------------

  function alea(min, max) {
    // random number [min..max[ . If no max is provided, [0..min[

    if (typeof max == 'undefined') return min * mrandom();
    return min + (max - min) * mrandom();
  }

  // - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -

  function intAlea(min, max) {
    // random integer number [min..max[ . If no max is provided, [0..min[

    if (typeof max == 'undefined') {
      max = min;
      min = 0;
    }
    return mfloor(min + (max - min) * mrandom());
  } // intAlea

  //------------------------------------------------------------------------
  // "class" Hexagon

  function Hexagon(kx, ky) {
    this.kx = kx;
    this.ky = ky;
    this.index = false;
  } // function Hexagon
  // - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -

  Hexagon.prototype.size = function () {
    // coordinates of centre
    this.xc = orgx + this.kx * 1.5 * radius;
    this.yc = orgy + this.ky * radius * rac3;
    if (this.kx & 1) this.yc -= radius * rac3s2; // odd columns, centre a bit higher
  }; // Hexagon.prototype.size

  // - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -

  Hexagon.prototype.drawHexagon = function (color) {
    let x, y;

    ctx.beginPath();
    for (let th = 0; th < m2PI; th += mPIS3) {
      x = this.xc + radius * mcos(th);
      y = this.yc + radius * msin(th);
      if (th == 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.stroke();
  }; // Hexagon.prototype.drawHexagon

  //-----------------------------------------------------------------------------
  //-----------------------------------------------------------------------------
  function Dot(kx, ky, index) {
    // creates new Dot at position grid position kx, ky
    // supposes grid[ky][kx] empty...

    this.kx = kx;
    this.ky = ky;
    this.index = index;
    grid[ky][kx].index = index;
    const hue = intAlea(360);
    this.color1 = `hsl(${hue},100%,60%)`;
    this.color2 = `hsl(${hue},100%,30%)`;
    this.draw();
  }

  // - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -

  // moves and draws
  Dot.prototype.move = function () {
    const dir = intAlea(6);
    const kky =
      this.ky +
      [
        [1, 1, 1, 0, -1, 0],
        [0, 1, 0, -1, -1, -1]
      ][this.kx & 1][dir];
    if (kky < 0 || kky >= nby) return false; // not moved

    const kkx = this.kx + [1, 0, -1, -1, 0, 1][dir];
    if (kkx < 0 || kkx >= nbx) return false; // not moved

    const c = grid[kky][kkx];

    if (c.index !== false && c.index !== this.index) return; // occupied by someone else
    // go to new place

    c.index = this.index;
    this.kx = kkx;
    this.ky = kky;
    this.draw();
  }; //

  Dot.prototype.draw = function () {
    if (this.prev) {
      grid[this.prev.ky][this.prev.kx].drawHexagon(this.color1);
    }
    this.prev = { kx: this.kx, ky: this.ky };
    grid[this.prev.ky][this.prev.kx].drawHexagon(this.color2);
  };

  //-----------------------------------------------------------------------------

  function createGrid() {
    let line;
    grid = [];
    for (let ky = 0; ky < nby; ++ky) {
      grid[ky] = line = []; // new line
      for (let kx = 0; kx < nbx; ++kx) {
        line[kx] = new Hexagon(kx, ky);
        line[kx].size();
      } // for let kx
    } // for ky
  } // createGrid

  //-----------------------------------------------------------------------------
  function createDots() {
    let kx, ky;
    dots = [];
    let nbDots = mround((nbx * nby) / 50);
    for (let k = 0; k < nbDots; ++k) {
      do {
        ky = intAlea(nby);
        kx = intAlea(nbx);
      } while (grid[ky][kx].index !== false);
      dots[k] = new Dot(kx, ky, k);
    } // for k
  }

  //-----------------------------------------------------------------------------
  //-----------------------------------------------------------------------------
  // returns false if nothing can be done, true if drawing done

  function startOver() {
    // canvas dimensions

    maxx = window.innerWidth;
    maxy = window.innerHeight;

    canv.style.left = (window.innerWidth - maxx) / 2 + 'px';
    canv.style.top = (window.innerHeight - maxy) / 2 + 'px';

    ctx.canvas.width = maxx;
    ctx.canvas.height = maxy;
    ctx.lineWidth = 0.5;
    //  ctx.lineJoin = 'round';   // placed here because reset when canvas resized

    radius = msqrt(maxx * maxy) / alea(100, 200);

    nbx = mfloor((maxx / radius - 0.5) / 1.5);
    nby = mfloor(maxy / radius / rac3 - 0.5); //

    if (nbx < 1 || nby < 1) return false; // nothing to draw

    orgx = (maxx - radius * (1.5 * nbx + 0.5)) / 2 + radius; // obvious, insn't it ?
    orgy = (maxy - radius * rac3 * (nby + 0.5)) / 2 + radius * rac3; // yet more obvious

    createGrid();
    createDots();

    return true; // ok
  } // startOver

  // - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -

  function clickCanvas(event) {
    events.push({ nature: 'click', event: event });
  }

  // - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -

  let animate;
  {
    // scope for animate

    let animState = 0;
    animate = function () {
      let event, dir, tEnd;

      if (events.length > 0) event = events.shift();
      if (event && event.nature == 'reset') animState = 0;
      if (event && event.nature == 'click') animState = 0;
      window.requestAnimationFrame(animate);

      switch (animState) {
        case 0:
          if (!startOver()) return;
          ++animState;
        // break;
        case 1:
          tEnd = performance.now() + SPEED;
          do {
            dots.forEach(dot => dot.move());
          } while (performance.now() < tEnd);
      } // switch (animState)
    }; // animate
  } // scope for animate

  //------------------------------------------------------------------------
  //------------------------------------------------------------------------
  // beginning of execution

  {
    canv = document.createElement('canvas');
    canv.style.position = 'absolute';
    document.body.appendChild(canv);
    ctx = canv.getContext('2d');
  } // canvas creation

  canv.addEventListener('click', clickCanvas);

  events = [{ nature: 'reset' }];

  window.requestAnimationFrame(animate);
}); // window load listener
