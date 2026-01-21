import type { SidebarGroup,BreadcrumbItems } from './types'

export const adminNavigation: SidebarGroup[] = [
  {
    title: "Nav 1",
    url: "/nav1",
    items: [
      {
        title: "Nav 1",
        url: "/nav1",
      },
   
    ],
  },
  {
    title: "Nav 2",
    url: "/nav2",
    items: [
      {
        title: "Nav 2",
        url: "/nav2",
      },
      {
        title:"Nav 2",
        url:"/nav2/create"
      }
   
    ],
  },
  {
    title: "Nav 3",
    url: "/nav3",
    items: [
      {
        title: "Nav 3",
        url: "/nav3",
      },
      
   
    ],
  },
  {
    title: "Nav 4",
    url: "/nav4",
    items: [
      {
        title: "Nav 4",
        url: "/nav4",
      },
    ],
  },
 
];

export const adminBreadcrumb:BreadcrumbItems['items'] = {
  '/':[{
    title:'Nav 1',
    url:'/'
  }],
  '/profile':[{
    title:'Nav 2',
    url:'/profile'
  }],
  '/nav3':[{
    title:'Nav 3',
    url:'/nav3'
  }],
  '/nav4':[{
    title:'Nav 4',
    url:'/nav4'
  },{
    title:'Nav 4',
    url:'/nav4/create'
   }],
   
}