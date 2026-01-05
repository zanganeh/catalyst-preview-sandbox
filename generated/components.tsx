import * as React from 'react'
import type { ComponentInstance } from '@/lib/premium/types/site-builder/component-instance'
import { ComponentType } from '@/lib/premium/components/cms/_core/types'
import type { ComponentLoaderKey } from '@/generated/runtime/loaders'
import { withComponentProbe } from '@/generated/runtime/component-probe'
import { AboutSectionAdapter, AccordionAdapter, ArticleHeaderAdapter, AuthorBioAdapter, BlogListAdapter, BlogPostAdapter, BreadcrumbsAdapter, CTABannerAdapter, CTAButtonGroupAdapter, CTANewsletterAdapter, CTASimpleAdapter, CardGridAdapter, CardItemAdapter, ChartAdapter, ContactFormAdapter, ContactInfoAdapter, ContentFeedAdapter, DataTableAdapter, FeatureGridAdapter, FeatureListAdapter, FeatureShowcaseAdapter, FooterAdapter, HeroBannerAdapter, HeroCarouselAdapter, HeroMinimalAdapter, HeroSimpleAdapter, HeroSplitAdapter, HeroVideoAdapter, HeroWithImageAdapter, HtmlBlockAdapter, ImageGalleryAdapter, LocationMapAdapter, LogoStripAdapter, MobileMenuAdapter, NavBarAdapter, PricingCardAdapter, PricingTableAdapter, QuoteBlockAdapter, RelatedPostsAdapter, ReviewCardAdapter, SidebarNavAdapter, SimpleFormAdapter, StatisticsAdapter, TabsAdapter, TeamGridAdapter, TestimonialGridAdapter, TextBlockAdapter, TimelineAdapter, TwoColumnAdapter, VideoEmbedAdapter, VideoPlayerAdapter } from '@/lib/premium/components/cms'

function normalizeComponentKey(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
}

export interface GeneratedComponentRenderer {
  type: string
  displayName: string
  componentType?: ComponentType
  regions: string[]
  loader?: ComponentLoaderKey
  render: (
    component: ComponentInstance,
    props: Record<string, unknown>,
    children: React.ReactNode[]
  ) => React.ReactNode
}

const registry: Record<string, GeneratedComponentRenderer> = {
  'about-section': {
    type: "about-section",
    displayName: 'AboutSectionAdapter',
    componentType: ComponentType.AboutSection,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <AboutSectionAdapter {...(props as unknown as React.ComponentProps<typeof AboutSectionAdapter>)} >
          {children}
        </AboutSectionAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'team-grid': {
    type: "team-grid",
    displayName: 'TeamGridAdapter',
    componentType: ComponentType.TeamGrid,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <TeamGridAdapter {...(props as unknown as React.ComponentProps<typeof TeamGridAdapter>)} >
          {children}
        </TeamGridAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'timeline': {
    type: "timeline",
    displayName: 'TimelineAdapter',
    componentType: ComponentType.Timeline,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <TimelineAdapter {...(props as unknown as React.ComponentProps<typeof TimelineAdapter>)} >
          {children}
        </TimelineAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'article-header': {
    type: "article-header",
    displayName: 'ArticleHeaderAdapter',
    componentType: ComponentType.ArticleHeader,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <ArticleHeaderAdapter {...(props as unknown as React.ComponentProps<typeof ArticleHeaderAdapter>)} >
          {children}
        </ArticleHeaderAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'author-bio': {
    type: "author-bio",
    displayName: 'AuthorBioAdapter',
    componentType: ComponentType.AuthorBio,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <AuthorBioAdapter {...(props as unknown as React.ComponentProps<typeof AuthorBioAdapter>)} >
          {children}
        </AuthorBioAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'blog-list': {
    type: "blog-list",
    displayName: 'BlogListAdapter',
    componentType: ComponentType.BlogList,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <BlogListAdapter {...(props as unknown as React.ComponentProps<typeof BlogListAdapter>)} >
          {children}
        </BlogListAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'blog-post': {
    type: "blog-post",
    displayName: 'BlogPostAdapter',
    componentType: ComponentType.BlogPost,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <BlogPostAdapter {...(props as unknown as React.ComponentProps<typeof BlogPostAdapter>)} >
          {children}
        </BlogPostAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'related-posts': {
    type: "related-posts",
    displayName: 'RelatedPostsAdapter',
    componentType: ComponentType.RelatedPosts,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <RelatedPostsAdapter {...(props as unknown as React.ComponentProps<typeof RelatedPostsAdapter>)} >
          {children}
        </RelatedPostsAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'contact-form': {
    type: "contact-form",
    displayName: 'ContactFormAdapter',
    componentType: ComponentType.ContactForm,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <ContactFormAdapter {...(props as unknown as React.ComponentProps<typeof ContactFormAdapter>)} >
          {children}
        </ContactFormAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'contact-info': {
    type: "contact-info",
    displayName: 'ContactInfoAdapter',
    componentType: ComponentType.ContactInfo,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <ContactInfoAdapter {...(props as unknown as React.ComponentProps<typeof ContactInfoAdapter>)} >
          {children}
        </ContactInfoAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'location-map': {
    type: "location-map",
    displayName: 'LocationMapAdapter',
    componentType: ComponentType.LocationMap,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <LocationMapAdapter {...(props as unknown as React.ComponentProps<typeof LocationMapAdapter>)} >
          {children}
        </LocationMapAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'simple-form': {
    type: "simple-form",
    displayName: 'SimpleFormAdapter',
    componentType: ComponentType.SimpleForm,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <SimpleFormAdapter {...(props as unknown as React.ComponentProps<typeof SimpleFormAdapter>)} >
          {children}
        </SimpleFormAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'accordion': {
    type: "accordion",
    displayName: 'AccordionAdapter',
    componentType: ComponentType.Accordion,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <AccordionAdapter {...(props as unknown as React.ComponentProps<typeof AccordionAdapter>)} >
          {children}
        </AccordionAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'card-grid': {
    type: "card-grid",
    displayName: 'CardGridAdapter',
    componentType: ComponentType.CardGrid,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <CardGridAdapter {...(props as unknown as React.ComponentProps<typeof CardGridAdapter>)} >
          {children}
        </CardGridAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'card-item': {
    type: "card-item",
    displayName: 'CardItemAdapter',
    componentType: ComponentType.CardItem,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <CardItemAdapter {...(props as unknown as React.ComponentProps<typeof CardItemAdapter>)} >
          {children}
        </CardItemAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'content-feed': {
    type: "content-feed",
    displayName: 'ContentFeedAdapter',
    componentType: ComponentType.ContentFeed,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <ContentFeedAdapter {...(props as unknown as React.ComponentProps<typeof ContentFeedAdapter>)} >
          {children}
        </ContentFeedAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'html-block': {
    type: "html-block",
    displayName: 'HtmlBlockAdapter',
    componentType: ComponentType.HtmlBlock,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <HtmlBlockAdapter {...(props as unknown as React.ComponentProps<typeof HtmlBlockAdapter>)} >
          {children}
        </HtmlBlockAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'image-gallery': {
    type: "image-gallery",
    displayName: 'ImageGalleryAdapter',
    componentType: ComponentType.ImageGallery,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <ImageGalleryAdapter {...(props as unknown as React.ComponentProps<typeof ImageGalleryAdapter>)} >
          {children}
        </ImageGalleryAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'quote-block': {
    type: "quote-block",
    displayName: 'QuoteBlockAdapter',
    componentType: ComponentType.QuoteBlock,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <QuoteBlockAdapter {...(props as unknown as React.ComponentProps<typeof QuoteBlockAdapter>)} >
          {children}
        </QuoteBlockAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'tabs': {
    type: "tabs",
    displayName: 'TabsAdapter',
    componentType: ComponentType.Tabs,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <TabsAdapter {...(props as unknown as React.ComponentProps<typeof TabsAdapter>)} >
          {children}
        </TabsAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'text-block': {
    type: "text-block",
    displayName: 'TextBlockAdapter',
    componentType: ComponentType.TextBlock,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <TextBlockAdapter {...(props as unknown as React.ComponentProps<typeof TextBlockAdapter>)} >
          {children}
        </TextBlockAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'two-column': {
    type: "two-column",
    displayName: 'TwoColumnAdapter',
    componentType: ComponentType.TwoColumn,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <TwoColumnAdapter {...(props as unknown as React.ComponentProps<typeof TwoColumnAdapter>)} >
          {children}
        </TwoColumnAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'video-embed': {
    type: "video-embed",
    displayName: 'VideoEmbedAdapter',
    componentType: ComponentType.VideoEmbed,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <VideoEmbedAdapter {...(props as unknown as React.ComponentProps<typeof VideoEmbedAdapter>)} >
          {children}
        </VideoEmbedAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'video-player': {
    type: "video-player",
    displayName: 'VideoPlayerAdapter',
    componentType: ComponentType.VideoPlayer,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <VideoPlayerAdapter {...(props as unknown as React.ComponentProps<typeof VideoPlayerAdapter>)} >
          {children}
        </VideoPlayerAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'cta-banner': {
    type: "cta-banner",
    displayName: 'CTABannerAdapter',
    componentType: ComponentType.CTABanner,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <CTABannerAdapter {...(props as unknown as React.ComponentProps<typeof CTABannerAdapter>)} >
          {children}
        </CTABannerAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'cta-button-group': {
    type: "cta-button-group",
    displayName: 'CTAButtonGroupAdapter',
    componentType: ComponentType.CTAButtonGroup,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <CTAButtonGroupAdapter {...(props as unknown as React.ComponentProps<typeof CTAButtonGroupAdapter>)} >
          {children}
        </CTAButtonGroupAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'cta-simple': {
    type: "cta-simple",
    displayName: 'CTASimpleAdapter',
    componentType: ComponentType.CTASimple,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <CTASimpleAdapter {...(props as unknown as React.ComponentProps<typeof CTASimpleAdapter>)} >
          {children}
        </CTASimpleAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'cta-with-form': {
    type: "cta-with-form",
    displayName: 'CTANewsletterAdapter',
    componentType: ComponentType.CTAWithForm,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <CTANewsletterAdapter {...(props as unknown as React.ComponentProps<typeof CTANewsletterAdapter>)} >
          {children}
        </CTANewsletterAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'chart': {
    type: "chart",
    displayName: 'ChartAdapter',
    componentType: ComponentType.Chart,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <ChartAdapter {...(props as unknown as React.ComponentProps<typeof ChartAdapter>)} >
          {children}
        </ChartAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'data-table': {
    type: "data-table",
    displayName: 'DataTableAdapter',
    componentType: ComponentType.DataTable,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <DataTableAdapter {...(props as unknown as React.ComponentProps<typeof DataTableAdapter>)} >
          {children}
        </DataTableAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'statistics': {
    type: "statistics",
    displayName: 'StatisticsAdapter',
    componentType: ComponentType.Statistics,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <StatisticsAdapter {...(props as unknown as React.ComponentProps<typeof StatisticsAdapter>)} >
          {children}
        </StatisticsAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'feature-grid': {
    type: "feature-grid",
    displayName: 'FeatureGridAdapter',
    componentType: ComponentType.FeatureGrid,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <FeatureGridAdapter {...(props as unknown as React.ComponentProps<typeof FeatureGridAdapter>)} >
          {children}
        </FeatureGridAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'feature-list': {
    type: "feature-list",
    displayName: 'FeatureListAdapter',
    componentType: ComponentType.FeatureList,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <FeatureListAdapter {...(props as unknown as React.ComponentProps<typeof FeatureListAdapter>)} >
          {children}
        </FeatureListAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'feature-showcase': {
    type: "feature-showcase",
    displayName: 'FeatureShowcaseAdapter',
    componentType: ComponentType.FeatureShowcase,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <FeatureShowcaseAdapter {...(props as unknown as React.ComponentProps<typeof FeatureShowcaseAdapter>)} >
          {children}
        </FeatureShowcaseAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'hero-banner': {
    type: "hero-banner",
    displayName: 'HeroBannerAdapter',
    componentType: ComponentType.HeroBanner,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <HeroBannerAdapter {...(props as unknown as React.ComponentProps<typeof HeroBannerAdapter>)} >
          {children}
        </HeroBannerAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'hero-carousel': {
    type: "hero-carousel",
    displayName: 'HeroCarouselAdapter',
    componentType: ComponentType.HeroCarousel,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <HeroCarouselAdapter {...(props as unknown as React.ComponentProps<typeof HeroCarouselAdapter>)} >
          {children}
        </HeroCarouselAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'hero-minimal': {
    type: "hero-minimal",
    displayName: 'HeroMinimalAdapter',
    componentType: ComponentType.HeroMinimal,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <HeroMinimalAdapter {...(props as unknown as React.ComponentProps<typeof HeroMinimalAdapter>)} >
          {children}
        </HeroMinimalAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'hero-simple': {
    type: "hero-simple",
    displayName: 'HeroSimpleAdapter',
    componentType: ComponentType.HeroSimple,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <HeroSimpleAdapter {...(props as unknown as React.ComponentProps<typeof HeroSimpleAdapter>)} >
          {children}
        </HeroSimpleAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'hero-split': {
    type: "hero-split",
    displayName: 'HeroSplitAdapter',
    componentType: ComponentType.HeroSplit,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <HeroSplitAdapter {...(props as unknown as React.ComponentProps<typeof HeroSplitAdapter>)} >
          {children}
        </HeroSplitAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'hero-video': {
    type: "hero-video",
    displayName: 'HeroVideoAdapter',
    componentType: ComponentType.HeroVideo,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <HeroVideoAdapter {...(props as unknown as React.ComponentProps<typeof HeroVideoAdapter>)} >
          {children}
        </HeroVideoAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'hero-with-image': {
    type: "hero-with-image",
    displayName: 'HeroWithImageAdapter',
    componentType: ComponentType.HeroWithImage,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <HeroWithImageAdapter {...(props as unknown as React.ComponentProps<typeof HeroWithImageAdapter>)} >
          {children}
        </HeroWithImageAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'breadcrumbs': {
    type: "breadcrumbs",
    displayName: 'BreadcrumbsAdapter',
    componentType: ComponentType.Breadcrumbs,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <BreadcrumbsAdapter {...(props as unknown as React.ComponentProps<typeof BreadcrumbsAdapter>)} >
          {children}
        </BreadcrumbsAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'footer': {
    type: "footer",
    displayName: 'FooterAdapter',
    componentType: ComponentType.Footer,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <FooterAdapter {...(props as unknown as React.ComponentProps<typeof FooterAdapter>)} >
          {children}
        </FooterAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'mobile-menu': {
    type: "mobile-menu",
    displayName: 'MobileMenuAdapter',
    componentType: ComponentType.MobileMenu,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <MobileMenuAdapter {...(props as unknown as React.ComponentProps<typeof MobileMenuAdapter>)} >
          {children}
        </MobileMenuAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'navbar': {
    type: "navbar",
    displayName: 'NavBarAdapter',
    componentType: ComponentType.NavBar,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <NavBarAdapter {...(props as unknown as React.ComponentProps<typeof NavBarAdapter>)} >
          {children}
        </NavBarAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'sidebar-nav': {
    type: "sidebar-nav",
    displayName: 'SidebarNavAdapter',
    componentType: ComponentType.SidebarNav,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <SidebarNavAdapter {...(props as unknown as React.ComponentProps<typeof SidebarNavAdapter>)} >
          {children}
        </SidebarNavAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'sidemenu': {
    type: "sidemenu",
    displayName: 'SidebarNavAdapter',
    componentType: ComponentType.SideMenu,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <SidebarNavAdapter {...(props as unknown as React.ComponentProps<typeof SidebarNavAdapter>)} >
          {children}
        </SidebarNavAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'pricing-card': {
    type: "pricing-card",
    displayName: 'PricingCardAdapter',
    componentType: ComponentType.PricingCard,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <PricingCardAdapter {...(props as unknown as React.ComponentProps<typeof PricingCardAdapter>)} >
          {children}
        </PricingCardAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'pricing-table': {
    type: "pricing-table",
    displayName: 'PricingTableAdapter',
    componentType: ComponentType.PricingTable,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <PricingTableAdapter {...(props as unknown as React.ComponentProps<typeof PricingTableAdapter>)} >
          {children}
        </PricingTableAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'logo-cloud': {
    type: "logo-cloud",
    displayName: 'LogoStripAdapter',
    componentType: ComponentType.LogoCloud,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <LogoStripAdapter {...(props as unknown as React.ComponentProps<typeof LogoStripAdapter>)} >
          {children}
        </LogoStripAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'reviews': {
    type: "reviews",
    displayName: 'ReviewCardAdapter',
    componentType: ComponentType.Reviews,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <ReviewCardAdapter {...(props as unknown as React.ComponentProps<typeof ReviewCardAdapter>)} >
          {children}
        </ReviewCardAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  },
  'testimonials': {
    type: "testimonials",
    displayName: 'TestimonialGridAdapter',
    componentType: ComponentType.Testimonials,
    regions: [],
    loader: undefined,
    render(component, props, children) {
      const element = (
        <TestimonialGridAdapter {...(props as unknown as React.ComponentProps<typeof TestimonialGridAdapter>)} >
          {children}
        </TestimonialGridAdapter>
      )

      // Extract region from component.props or use default
      const region = component.props?.region || 'main'
      const loaderKey = 'none'

      return withComponentProbe(element, {
        id: component.id,
        type: component.type,
        region: region,
        loaderKey: loaderKey
      })
    }
  }
}

export function getGeneratedComponentRenderer(component: ComponentInstance): GeneratedComponentRenderer | undefined {
  const key = normalizeComponentKey(component.type ?? '')
  return registry[key]
}

export const generatedComponentRegistry = registry
