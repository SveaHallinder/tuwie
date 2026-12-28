const navy='#16243D',pine='#2F5D50',gold='#EFB84A',peach='#E27D5F'
function face(x,y,k=1){
return `<g transform="translate(${x} ${y}) scale(${k})" fill="#16243D" stroke="none"><ellipse cx="-5" rx="1.15" ry="1.85"/><ellipse cx="5" rx="1.15" ry="1.85"/><path d="M-3 3Q0 7 3 3" fill="none" stroke="#16243D" stroke-width="1.4" stroke-linecap="round"/><g fill="#e97054"><ellipse cx="-8" cy="3" rx="2.2" ry="1.4"/><ellipse cx="8" cy="3" rx="2.2" ry="1.4"/></g></g>`
}
const ring=(n,part)=>Array.from({length:n},(_,i)=>'<g transform="rotate('+i*360/n+' 32 32)">'+part+'</g>').join('')
const motifs=[
'<path d="M16 43Q32 26 33 8Q46 18 47 40" fill="none" stroke="#2F5D50" stroke-width="3.3"/><path fill="#2F5D50" d="M33 8Q47 -2 60 14Q41 20 33 8M33 8Q12 1 4 21Q26 23 33 8"/><circle fill="#e65441" cx="16" cy="46" r="14"/><circle fill="#ed6045" cx="47" cy="42" r="15"/>'+face(16,45,.85)+face(47,41,.85),
null,null,null,
ring(8,'<ellipse cx="32" cy="15" rx="9" ry="14" fill="#fffdf6" stroke="#e4b587" stroke-width=".8"/>')+'<circle cx="32" cy="32" r="15" fill="#efb84a"/>'+face(32,31,1.2),
null,'',
ring(12,'<path d="M32 2L38 15H26Z" fill="#efb84a" stroke="#efb84a" stroke-width="2.5"/>')+'<circle cx="32" cy="32" r="21" fill="#efb84a"/>'+face(32,31,1.45),
'<path d="M11 30Q15 1 40 7Q55 8 58 33Q66 54 46 58H15Q1 55 5 40Z" fill="#fffdf7" stroke="#16243d" stroke-width="1.6"/><path d="M6 38Q-3 29 9 23Q12 4 28 8Q19 27 6 38M42 8Q61 10 54 30Q45 27 42 8" fill="#794536"/>'+face(32,32,1.25)+'<ellipse cx="32" cy="36" rx="3" ry="2" fill="#16243d"/>',
'<path d="M5 19H59V43Q59 58 43 58H21Q5 58 5 43Z" fill="#e27d5f"/><path d="M3 19V9H61V19Z" fill="#2f5d50"/><path d="M16 10V18M30 10V18M44 10V18" stroke="#f6f6f3" stroke-width="3"/>'+face(32,36,1.5),
'<path d="M31 4Q33 1 36 8L42 21L58 23Q64 24 59 30L47 41L50 57Q51 63 44 59L32 51L17 59Q11 63 13 54L16 40L4 29Q0 23 8 22L22 20Z" fill="#efb84a"/>'+face(32,32,1.15),
'<path d="M6 23Q6 10 18 14Q28 4 37 15Q50 10 57 21Q67 44 36 60Q29 64 16 49Q5 35 6 23" fill="#e65744"/><path d="M32 14Q21 0 10 9L22 16L13 22L29 21L34 28L38 20L54 21L43 13L50 4Q36 1 32 14" fill="#2f5d50"/>'+face(32,34,1.1)+'<path d="M17 28v2m31-2v2M24 45v2m15-1v2m-7 3v2" stroke="white" stroke-width="2"/>',
'<path d="M4 36Q20 11 47 28L60 18V49L46 40Q28 62 4 36" fill="#2f5d50"/><path d="M7 36Q15 17 33 26Q42 35 33 46Q19 52 7 36" fill="#e27d5f"/><circle cx="16" cy="33" r="2"/><path d="M10 40Q16 42 18 38" stroke="#16243d" fill="none" stroke-width="2"/><circle cx="10" cy="15" r="4" fill="#79b4ba"/><circle cx="19" cy="7" r="3" fill="#79b4ba"/>',
'<path d="M12 38Q2 36 6 24Q7 19 14 19Q20 4 34 15Q43 10 49 21Q64 22 59 36Q57 44 41 43H20Z" fill="white" stroke="#88acbc" stroke-width="2"/>'+face(32,28,1.2)+'<path d="M17 48l-4 7m18-6-4 8m20-8-4 7" stroke="#498aa4" stroke-width="4"/>'
]
